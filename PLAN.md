# 3D Pallet Display Builder - Implementation Plan

## Context
The workplace runs a holiday pallet program selling pallets with 4-sided displays loaded with holiday items. This app lets users design pallets in 3D: assign SKUs, drag-and-drop products onto display surfaces, spin/orbit the pallet, and export planograms. Currently no code exists (empty repo).

## Tech Stack
- **Vite + React + TypeScript** - fast dev server, modern tooling
- **Three.js via React Three Fiber + @react-three/drei** - declarative 3D in React
- **Zustand + Immer** - lightweight state management with immutable updates
- **Tailwind CSS** - utility-first styling
- **Radix UI** - accessible UI primitives (dialogs, tabs, selects, tooltips)
- **PapaParse + xlsx** - CSV/Excel import
- **jsPDF + html2canvas** - PDF/image export

## Architecture Overview

### App Layout
```
+--------------------------------------------------+
|  TopToolbar (mode switch, save/load, export)      |
+----------+------------------------+---------------+
|          |                        |               |
|  Left    |   3D Viewport          |  Right Panel  |
|  Panel   |   (React Three Fiber)  |  (Properties) |
| (Product |                        |               |
|  Catalog)|                        |               |
|          |                        |               |
+----------+------------------------+---------------+
|  BottomBar (status / layer selector)              |
+--------------------------------------------------+
```

### Two Pallet Modes
1. **Display Tower** - Pallet base + 4 tall display walls. Items placed on wall faces via grid zones + free drag with snap.
2. **Stacked Pallet** - Flat pallet with items stacked in layers + divided into sections/bins.

### Coordinate System
1 inch = 1 scene unit. Standard pallet (48x40") = 48x40 in scene.

---

## Core Data Models

### Product
```typescript
interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category: string;              // e.g., "Candy", "Decorations"
  holiday: HolidayType;          // 'christmas' | 'halloween' | 'easter' | etc.
  dimensions: {
    width: number;               // inches
    height: number;
    depth: number;
  };
  weight?: number;               // pounds
  imageUrl?: string;             // product image for 3D texture
  color?: string;                // fallback color if no image
  unitCost?: number;
  unitPrice?: number;
  unitsPerCase?: number;
}
```

### Pallet Config
```typescript
type PalletMode = 'display-tower' | 'stacked';

interface PalletConfig {
  id: string;
  name: string;
  mode: PalletMode;
  base: {
    width: number;               // X axis (inches), e.g. 48
    depth: number;               // Z axis (inches), e.g. 40
    height: number;              // Y axis (inches), typically 6
    preset?: '48x40' | '48x48' | '42x42' | '48x42' | 'custom';
  };
  tower?: {
    wallHeight: number;
    wallThickness: number;
    walls: {
      front: WallConfig;
      back: WallConfig;
      left: WallConfig;
      right: WallConfig;
    };
  };
  stacked?: {
    layers: LayerConfig[];
    maxHeight: number;
  };
}

interface WallConfig {
  enabled: boolean;
  gridColumns: number;
  gridRows: number;
  backgroundColor?: string;
  backgroundImage?: string;
}

interface LayerConfig {
  id: string;
  index: number;                 // 0 = bottom
  height: number;
  sections: SectionConfig[];
}

interface SectionConfig {
  id: string;
  name: string;
  bounds: { x: number; z: number; width: number; depth: number };  // normalized 0-1
  color?: string;
}
```

### Placement
```typescript
interface PlacedItem {
  id: string;
  productId: string;
  position: TowerPlacement | StackedPlacement;
  rotation: number;              // 0, 90, 180, 270 degrees
  quantity: number;
  displayMode: 'face-out' | 'spine-out' | 'top-down';
}

interface TowerPlacement {
  type: 'tower';
  wall: 'front' | 'back' | 'left' | 'right';
  gridCol: number;
  gridRow: number;
  colSpan: number;
  rowSpan: number;
  offsetX?: number;              // free-drag offset from grid snap
  offsetY?: number;
}

interface StackedPlacement {
  type: 'stacked';
  layerId: string;
  sectionId?: string;
  x: number;                     // inches from origin
  z: number;
}
```

### Project
```typescript
interface Project {
  id: string;
  name: string;
  description?: string;
  holiday: HolidayType;
  palletConfig: PalletConfig;
  placements: PlacedItem[];
  products: Product[];           // embedded product data
  metadata: {
    createdAt: string;
    updatedAt: string;
    createdBy?: string;
    tags?: string[];
  };
  version: number;               // schema version for migrations
}
```

---

## State Management (5 Zustand Stores)

| Store | Purpose |
|-------|---------|
| `useProjectStore` | Save/load/create projects, project list |
| `usePalletStore` | Pallet dimensions, wall configs, layers |
| `useProductStore` | Product catalog, search/filter |
| `usePlacementStore` | Item placements, undo/redo, collision validation |
| `useUIStore` | Selection, drag state, camera preset, panel sizes |

All stores use Zustand `persist` middleware for localStorage and `immer` middleware for immutable updates.

---

## 3D Scene Architecture

### Realistic Rendering
- HDR environment map (warehouse preset) for reflections/indirect light
- Directional light with 2048x2048 shadow map
- Contact shadows on ground plane
- PBR materials: wood texture (diffuse + normal map) on pallet, cardboard on walls
- Product images mapped as textures on product boxes (RoundedBox from drei)
- ACES filmic tone mapping

### Display Tower Scene Graph
```
<Canvas shadows preserveDrawingBuffer>
  <Environment preset="warehouse" />
  <directionalLight castShadow />
  <ContactShadows />
  <OrbitControls />
  <GridFloor />
  <PalletBase />              <!-- Textured wooden pallet -->
  <DisplayWall face="front" />
  <DisplayWall face="back" />
  <DisplayWall face="left" />
  <DisplayWall face="right" />
  <PlacedProduct />...        <!-- Product boxes with image textures -->
  <ProductGhost />            <!-- Translucent preview during drag -->
  <PlacementController />     <!-- Raycast + snap + collision orchestrator -->
</Canvas>
```

### Interaction System (Drag & Drop)
1. HTML drag starts in product catalog panel
2. Pointer enters Canvas → PlacementController raycasts against wall/layer surfaces
3. SnapEngine snaps intersection point to nearest grid cell
4. CollisionDetector checks for overlaps (AABB in 2D on wall plane)
5. ProductGhost renders at snap position (green=valid, red=conflict)
6. On drop → `usePlacementStore.placeItem()` commits placement + pushes undo stack

### Wall Selection
- Click wall → camera smoothly animates to face it straight-on
- Grid overlay becomes prominent, other walls go semi-transparent
- Keyboard shortcuts: 1/2/3/4 for front/back/left/right

### Keyboard Shortcuts
| Key | Action |
|-----|--------|
| Delete/Backspace | Remove selected item |
| R | Rotate selected item 90° |
| Ctrl+Z | Undo |
| Ctrl+Shift+Z / Ctrl+Y | Redo |
| Ctrl+S | Save project |
| 1/2/3/4 | Camera to front/back/left/right wall |
| G | Toggle grid visibility |
| L | Toggle label visibility |

---

## Folder Structure
```
src/
  main.tsx, App.tsx
  types/
    pallet.ts, product.ts, placement.ts, project.ts
  stores/
    useProjectStore.ts, usePalletStore.ts, useProductStore.ts,
    usePlacementStore.ts, useUIStore.ts, useExportStore.ts
  components/
    layout/
      AppShell.tsx, TopToolbar.tsx, LeftPanel.tsx, RightPanel.tsx,
      BottomBar.tsx, PanelResizer.tsx
    catalog/
      ProductCatalog.tsx, ProductCard.tsx, ProductSearch.tsx,
      CategoryFilter.tsx, ImportDialog.tsx, ProductForm.tsx
    properties/
      PropertiesPanel.tsx, PalletSettings.tsx, WallSettings.tsx,
      ItemProperties.tsx, LayerSettings.tsx, SectionSettings.tsx
    toolbar/
      ModeSwitch.tsx, SaveLoadMenu.tsx, ExportMenu.tsx, UndoRedoButtons.tsx
  scene/
    SceneRoot.tsx, SceneEnvironment.tsx, CameraController.tsx, GridFloor.tsx
    pallet/
      PalletBase.tsx, DisplayTower.tsx, DisplayWall.tsx, WallGrid.tsx,
      StackedPallet.tsx, PalletLayer.tsx, SectionDivider.tsx
    items/
      PlacedProduct.tsx, ProductGhost.tsx, DragProxy.tsx, ProductLabel.tsx
    interaction/
      PlacementController.tsx, WallSelector.tsx, SnapEngine.tsx,
      CollisionDetector.tsx, SelectionOutline.tsx
    effects/
      PlacementHighlight.tsx, SelectionGlow.tsx
  hooks/
    useGridSnap.ts, useCollisionCheck.ts, useDragDrop.ts,
    useScreenshot.ts, useKeyboardShortcuts.ts, usePalletDimensions.ts
  services/
    importService.ts, exportService.ts, storageService.ts,
    shareService.ts, validationService.ts
  utils/
    dimensions.ts, palletPresets.ts, gridMath.ts, collisionMath.ts,
    textureLoader.ts, constants.ts
  styles/
    globals.css
public/
  textures/
    wood-pallet.jpg, cardboard.jpg, wood-normal.jpg, warehouse.hdr
```

---

## Implementation Phases

### Phase 1: Foundation
Vite project setup, Tailwind, basic app shell, 3D Canvas with environment/lighting, textured pallet base mesh, orbit controls, grid floor.

**Files:** `vite.config.ts`, `package.json`, `tsconfig.json`, `tailwind.config.ts`, `src/main.tsx`, `src/App.tsx`, `src/types/pallet.ts`, `src/stores/usePalletStore.ts`, `src/stores/useUIStore.ts`, `src/scene/SceneRoot.tsx`, `src/scene/SceneEnvironment.tsx`, `src/scene/CameraController.tsx`, `src/scene/GridFloor.tsx`, `src/scene/pallet/PalletBase.tsx`, `src/utils/constants.ts`, `src/utils/palletPresets.ts`

**Milestone:** Rotatable realistic pallet base in browser.

### Phase 2: Display Tower
4 display walls positioned on pallet edges with cardboard texture, grid overlays on each wall, click-to-select wall with camera animation, pallet dimension controls (presets + custom), wall settings (grid density, enable/disable).

**Files:** `src/scene/pallet/DisplayTower.tsx`, `src/scene/pallet/DisplayWall.tsx`, `src/scene/pallet/WallGrid.tsx`, `src/scene/interaction/WallSelector.tsx`, `src/components/layout/AppShell.tsx`, `src/components/properties/PalletSettings.tsx`, `src/components/properties/WallSettings.tsx`, `src/components/toolbar/ModeSwitch.tsx`, `src/styles/globals.css`

**Milestone:** Configurable tower with clickable walls and grids.

### Phase 3: Product Catalog
Product type definitions, product store, left panel UI with search/filter, product card thumbnails, manual product entry form, CSV/Excel import dialog with column mapping + validation preview.

**Files:** `src/types/product.ts`, `src/stores/useProductStore.ts`, `src/components/layout/LeftPanel.tsx`, `src/components/catalog/ProductCatalog.tsx`, `src/components/catalog/ProductCard.tsx`, `src/components/catalog/ProductSearch.tsx`, `src/components/catalog/CategoryFilter.tsx`, `src/components/catalog/ProductForm.tsx`, `src/components/catalog/ImportDialog.tsx`, `src/services/importService.ts`, `src/services/validationService.ts`

**Milestone:** Import CSV, browse/search products in catalog.

### Phase 4: Placement System (Tower Mode)
Placement store with undo/redo, drag-from-catalog to 3D wall, grid snap engine, AABB collision detection, product ghost preview (green/red), placed product meshes with image textures, selection outline + item properties panel, keyboard shortcuts.

**Files:** `src/types/placement.ts`, `src/stores/usePlacementStore.ts`, `src/scene/items/PlacedProduct.tsx`, `src/scene/items/ProductGhost.tsx`, `src/scene/items/ProductLabel.tsx`, `src/scene/interaction/PlacementController.tsx`, `src/scene/interaction/SnapEngine.tsx`, `src/scene/interaction/CollisionDetector.tsx`, `src/scene/interaction/SelectionOutline.tsx`, `src/scene/effects/PlacementHighlight.tsx`, `src/hooks/useGridSnap.ts`, `src/hooks/useCollisionCheck.ts`, `src/hooks/useDragDrop.ts`, `src/utils/gridMath.ts`, `src/utils/collisionMath.ts`, `src/components/properties/ItemProperties.tsx`, `src/components/layout/RightPanel.tsx`

**Milestone:** Full drag-and-drop placement on tower walls.

### Phase 5: Stacked Pallet Mode
Stacked pallet container with layer rendering, layer add/remove + height config, section dividers within layers, bottom bar layer selector, XZ grid snap for stacked placement, layer-based collision detection.

**Files:** `src/scene/pallet/StackedPallet.tsx`, `src/scene/pallet/PalletLayer.tsx`, `src/scene/pallet/SectionDivider.tsx`, `src/components/layout/BottomBar.tsx`, `src/components/properties/LayerSettings.tsx`, `src/components/properties/SectionSettings.tsx`

**Milestone:** Switch to stacked mode, define layers/sections, place products.

### Phase 6: Save/Load & Export
Project store, localStorage CRUD, save/load UI, screenshot export (high-res canvas capture), PDF planogram (programmatic camera per wall → multi-page PDF with SKU tables), JSON project file export/import for sharing, shareable .pallet file download.

**Files:** `src/types/project.ts`, `src/stores/useProjectStore.ts`, `src/stores/useExportStore.ts`, `src/services/storageService.ts`, `src/services/exportService.ts`, `src/services/shareService.ts`, `src/hooks/useScreenshot.ts`, `src/components/toolbar/SaveLoadMenu.tsx`, `src/components/toolbar/ExportMenu.tsx`, `src/hooks/useKeyboardShortcuts.ts`

**Milestone:** Full persistence and all export formats working.

### Phase 7: Polish
Undo/redo visual indicators, responsive panel resizing, loading/empty states, tooltips, performance optimization (instanced meshes for repeated products), touch/tablet support, accessibility.

---

## Key Dependencies
```
# 3D Rendering
three @react-three/fiber @react-three/drei @types/three

# State Management
zustand immer

# UI
@radix-ui/react-dialog @radix-ui/react-tabs @radix-ui/react-select
@radix-ui/react-tooltip @radix-ui/react-popover
tailwindcss @tailwindcss/vite

# File Import/Export
papaparse @types/papaparse xlsx
jspdf html2canvas

# Utilities
nanoid

# Dev
leva r3f-perf
```

---

## Technical Notes

### HTML-to-3D Drag Bridge
The catalog is rendered in normal HTML (left panel). When dragging a product, we use pointer events on an invisible plane in the 3D scene to track the cursor position. PlacementController raycasts to find wall intersections and renders a ghost preview at the snapped position. On drop, the placement is committed to the store.

### PDF Planogram Generation
1. Programmatically position camera facing each wall straight-on
2. Render + capture each view via `gl.domElement.toBlob()`
3. Compose into multi-page PDF with jsPDF: overview (isometric), then one page per wall face with grid + SKU labels, final page = Bill of Materials summary table

### Future Backend Preparation
The storage service uses a clean adapter interface (`saveProject`, `loadProject`, `listProjects`, `deleteProject`) that can swap from `LocalStorageAdapter` to `ApiStorageAdapter` when a backend is added.

---

## Verification Plan
1. **Phase 1**: Open browser → see textured pallet, orbit/zoom/pan works, shadows render
2. **Phase 2**: Click walls → camera snaps to face, adjust grid density → grid updates, change dimensions → pallet resizes
3. **Phase 3**: Import a test CSV → products appear in catalog, search/filter works
4. **Phase 4**: Drag product from catalog → ghost appears on wall → drop → product sticks, try overlapping → red indicator, undo → item removed
5. **Phase 5**: Switch to stacked mode → layers visible, add sections → dividers render, place items in layers
6. **Phase 6**: Save project → reload page → load project → everything restored, export PDF → multi-page planogram, export screenshot → high-res image
7. **Phase 7**: Keyboard shortcuts work, panels resize, no console errors, smooth 60fps

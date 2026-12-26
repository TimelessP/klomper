# Klomper 2D Simulation Specifications

## Title
Klomper

## Concept Overview
A 2D physics-based simulation of a helium-filled envelope (balloon) with a suspended platform below it, operated by a pilot who walks on the platform. The platform has handrails equipped with hand wheels that control hanging "feet" (weighted water containers) via flexible ropes. The goal is to determine if this contraption can "walk" across various terrains by rotating the feet in sequences controlled by the user.

## Physical Structure

### Helium Envelope
- Large helium-filled balloon providing upward buoyancy force.
- Approx. dimensions (tunable): width ~8-12m, height ~6-10m (elliptical or rounded rectangle in 2D side view).
- Buoyancy force: constant upward force sufficient to nearly neutralize the total weight of platform + pilot + feet when feet are empty/light, allowing controlled floating/hovering with margin for pitching and walking dynamics.
- Attached via multiple ropes (or rigid-ish suspension) to the platform below, allowing pitching (rotation) of both envelope and platform when loads are uneven.

### Platform
- Long rectangular platform oriented front-to-back (along X-axis in simulation).
- Length: approximately 6-8 meters.
- Width (in 2D depth ignored): represented as thickness.
- Has handrails along both long sides (left and right relative to forward direction).
- Pilot stands/walks on the platform; pilot mass is significant and can shift position slightly for balance, but primarily controlled via feet.
- Platform can pitch (rotate in the 2D plane) due to uneven rope tensions from the feet or envelope attachments.

### Hand Wheels
- Four hand wheels per side (total 8 wheels).
- Diameter: ~1 meter each.
- Positioned at even intervals along the length of the handrails on both sides of the platform (front to back).
- Each wheel is rotatable by the user (simulator controls).
- A separate flexible rope is attached at a single point on the circumference (radius) of each wheel.
- Rotating a wheel changes the effective hanging length / phase of the rope attachment point, allowing the foot to be lifted, lowered, or swung in an arc-like motion relative to the platform.

### Ropes
- Flexible ropes connecting each wheel to its corresponding "foot".
- Full rope physics: can go slack, stretch slightly (with low spring constant if modeled as springs), swing freely under gravity and inertia, collide with terrain/obstacles if needed.
- Length: sufficient so that when wheels are positioned with attachment point at bottom, feet rest on ground with some slack possible; when attachment at top, feet are raised significantly.
- Attachment: one end fixed to a point on the wheel rim; other end attached to the top of the foot container.

### Feet ("Foot" Containers)
- Tough plastic water containers (rectangular or cylindrical jugs in 2D representation).
- Hanging below each rope.
- Water can be added or removed to calibrate mass/weight of each foot individually (user or preset controls for calibration).
- Mass range: empty ~few kg, full ~20-50kg or tunable so that combined feet can provide significant downward force and ground reaction.
- Interact with terrain via collision: can plant, push, drag, float on water, get stuck in bushes, etc.
- Primary means of propulsion and balance: by rotating wheels, the pilot swings/raises/lowers feet in sequences to "step" or push against the ground, generating horizontal force and torque.

## Dynamics & Physics Requirements

### Core Physics
- 2D rigid body + soft body (ropes) simulation.
- Gravity: downward (Y negative or positive depending on coord system; standard screen Y-down or physics Y-up).
- Buoyancy: constant or volume-based upward force on envelope; may include slight drag.
- Rope physics: preferably verlet integration, distance constraints, or spring-damper with low stiffness for flexibility; must support slack (no compression force).
- Collisions: feet vs terrain, platform vs terrain (if it dips), envelope vs terrain (rare), ropes vs obstacles optional.
- Friction: static/dynamic on feet-terrain contact; varies by terrain type.
- Pitching: entire system can rotate (pitch) about center of mass or via torque from uneven foot forces and envelope suspension. Envelope and platform may have relative pitch limited by suspension ropes.
- Momentum, inertia for all rigid bodies (envelope, platform, each foot, pilot if separate).
- Delta-time based integration for frame-rate independence.
- Target: 25 FPS simulation/render loop, using requestAnimationFrame with measured delta time (clamped for stability).

### Walking Mechanism
- User rotates individual wheels or groups of wheels (via keyboard, mouse, or UI buttons/sliders).
- Sequences of rotations allow feet to:
  - Lift off ground
  - Swing forward/backward
  - Plant and push against terrain
  - Adjust effective stance for balance on slopes
- On water: feet can act as paddles or buoyancy aids if partially submerged; containers may float.
- Goal of simulation: observe whether coordinated foot movements can produce net forward locomotion across terrains without tipping or losing control.

## Terrains
Support switching or scrolling between / procedural generation of:
1. **Flat ground**: level solid surface, moderate friction.
2. **Gentle slope**: incline of ~5-15 degrees.
3. **Steep slope**: incline of ~20-35 degrees (challenging for balance).
4. **Water**: flat or wavy water surface; feet interact with buoyancy, drag, and possible floating; platform/envelope must stay above or handle partial submersion gracefully.
5. **Bushy / vegetated terrain**: irregular ground with obstacles, high friction or snagging points, variable height; feet can get tangled or push through with resistance.

Terrain should be deformable or have collision geometry that feet can push against for propulsion. Camera follows the Klomper.

## Controls & UI
- Keyboard / mouse / on-screen controls to rotate each of the 8 wheels independently (e.g., number keys, mouse drag on wheel representations, or grouped controls like "left front pair", etc.).
- Controls to add/remove water from individual feet (mass calibration).
- Terrain selector.
- Pause, reset, slow-motion optional.
- Display: real-time visualization of envelope, platform, handrails, wheels, ropes (as polylines or segmented), feet, pilot silhouette optional, terrain.
- Debug overlays optional: forces, tensions, center of mass, contact points.
- Pitch angle indicator, velocity, etc.

## Technical Implementation Constraints
- Single self-contained HTML + CSS + JS file.
- Filename pattern: `klomper-<ai-model-name>.html` (e.g., klomper-grok.html).
- No external libraries preferred (vanilla JS); if needed, CDN for simple physics helpers acceptable but aim for pure implementation.
- Canvas-based rendering (HTML5 Canvas 2D).
- 25 FPS target with delta-time physics step.
- Responsive or fixed canvas size with good visibility of the full structure and several meters of terrain.
- Assumptions allowed and should be documented in code comments or a small in-app help panel:
  - Exact dimensions, masses, buoyancy magnitude, rope lengths, spring constants, friction coefficients.
  - Coordinate system (recommend physics Y-up, render with flip, or pure screen coords).
  - Simplifications: 2D only (no out-of-plane motion), approximate envelope shape, discrete wheel rotation steps or continuous, no detailed fluid sim for water (approximate buoyancy + drag), simplified bush collision (circles or heightmap resistance).

## Success Criteria for the Simulation
- Visually clear representation of the Klomper structure and rope dynamics.
- User can interactively rotate wheels and observe feet responding with realistic hanging/swinging/planting behavior.
- System exhibits pitching when loads are asymmetric.
- On flat/gentle terrain, coordinated foot movements can produce noticeable forward or corrective motion.
- On steep slopes and water, the difficulty and possible failure modes (tipping, sinking, stalling) are apparent.
- Stable simulation at ~25 FPS without excessive energy gain or tunneling.

## Open Assumptions (to be resolved in implementation)
- Precise numerical values for sizes, masses, forces.
- Exact rope attachment and wheel rotation mechanics (angular position maps to hanging point height and slight horizontal offset).
- Whether pilot is a movable mass or fixed relative to platform.
- Level of water simulation fidelity.
- Whether multiple feet can be controlled simultaneously with modifiers (Shift/Ctrl for groups).
- Camera behavior (follow, zoom).
- Visual style (simple shapes, colored polygons, or more illustrative).

This specification is the master prompt for implementing the Klomper simulator across different AI models. Implementations should prioritize playable physics and clear visualization of the walking concept over photorealism.

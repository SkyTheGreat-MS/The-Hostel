/**
 * Shared mobile touch input contract for The Hostel.
 *
 * Touch controls write into a mutable {@link MobileInputState} ref so the
 * Three.js `useFrame` loop can read movement vectors, look deltas, and
 * discrete action triggers at 60fps without causing React re-renders.
 *
 * Desktop keyboard/mouse handlers remain intact and run alongside this bridge.
 */

/** DOM attribute placed on mobile touch control roots so window pointer handlers can ignore them. */
export const MOBILE_CONTROLS_ATTR = 'data-mobile-controls';

export interface MobileMoveVector {
  /** Horizontal strafe axis in [-1, 1]: -1 = left (A), +1 = right (D). */
  x: number;
  /** Vertical movement axis in [-1, 1]: +1 = forward (W), -1 = backward (S). */
  y: number;
}

export interface MobileLookDelta {
  /** Accumulated horizontal look delta in CSS pixels since last consume (positive = look right). */
  dx: number;
  /** Accumulated vertical look delta in CSS pixels since last consume (positive = look down). */
  dy: number;
}

export type MobileActionTrigger = 'interact' | 'inventory' | 'equip';

export interface MobileActionFlags {
  /** One-shot interact trigger (mirrors pressing E). Consumed and reset to false by the bridge. */
  interact: boolean;
  /** One-shot inventory toggle trigger (mirrors pressing Tab). Consumed and reset to false. */
  inventory: boolean;
  /** One-shot equip / stow / quick-use trigger (mirrors toggling held item or Q/P). Consumed and reset to false. */
  equip: boolean;
}

export interface MobileInputState {
  /** Normalized virtual joystick movement vector in [-1, 1]. */
  move: MobileMoveVector;
  /** Pending touch-look pixel deltas; the input bridge reads and zeros these each frame. */
  look: MobileLookDelta;
  /** Discrete one-shot action flags for polling consumers. */
  actions: MobileActionFlags;
  /** True when the virtual joystick is pushed past the sprint threshold (mirrors Shift). */
  sprint?: boolean;
}

export interface MobileActionHandlers {
  /** Trigger primary interaction with the current reticle target (mirrors E). */
  onInteract: () => void;
  /** Toggle the inventory drawer open/closed (mirrors Tab). */
  onInventory: () => void;
  /** Equip, cycle, or stow the active held item (mirrors Q/P). */
  onEquip: () => void;
}

export interface MobileInputBridge {
  /** Mutable state ref read per-frame by Three.js without React re-renders. */
  stateRef: { current: MobileInputState };
  /** Trigger a discrete action flag (and optional handler). */
  triggerAction: (action: MobileActionTrigger) => void;
  /** Reset all movement, look deltas, sprint, and pending action flags to neutral. */
  reset: () => void;
}

/** Create a neutral MobileInputState object. */
export function createInitialMobileInputState(): MobileInputState {
  return {
    move: { x: 0, y: 0 },
    look: { dx: 0, dy: 0 },
    actions: {
      interact: false,
      inventory: false,
      equip: false,
    },
    sprint: false,
  };
}

/** Consume and zero pending look deltas from a mutable MobileInputState. */
export function consumeLookDelta(state: MobileInputState): MobileLookDelta {
  const dx = state.look.dx;
  const dy = state.look.dy;
  state.look.dx = 0;
  state.look.dy = 0;
  return { dx, dy };
}

/** Consume and clear a single discrete action flag if set. */
export function consumeAction(
  state: MobileInputState,
  action: MobileActionTrigger
): boolean {
  if (!state.actions[action]) return false;
  state.actions[action] = false;
  return true;
}

/** Reset movement, look, sprint, and action flags in-place. */
export function resetMobileInputState(state: MobileInputState): void {
  state.move.x = 0;
  state.move.y = 0;
  state.look.dx = 0;
  state.look.dy = 0;
  state.actions.interact = false;
  state.actions.inventory = false;
  state.actions.equip = false;
  state.sprint = false;
}

/** Return true if the DOM event originated from within the MobileControls overlay. */
export function isMobileControlEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(`[${MOBILE_CONTROLS_ATTR}="true"]`));
}

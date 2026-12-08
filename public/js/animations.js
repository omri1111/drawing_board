export const CHARACTER_ANIMATIONS = [
  {id: 'walk-place', label: 'Идти (на месте)'},
  {id: 'walk-around', label: 'Гулять'},
  {id: 'run-place', label: 'Бег (на месте)'},
  {id: 'run-around', label: 'Бегать'},
  {id: 'jump', label: 'Прыгать'},
  {id: 'none', label: 'На месте'},
];

export const STICKER_ANIMATIONS = [
  {id: 'drive-around', label: 'Ехать'},
  {id: 'fly-around', label: 'Летать'},
  {id: 'swim-around', label: 'Плыть'},
  {id: 'jump', label: 'Прыгать'},
  {id: 'spin', label: 'Крутиться'},
  {id: 'none', label: 'На месте'},
];

const DEFAULT_ANIM_BY_BASE = {
  person: 'walk-place',
  man: 'walk-place',
  boy: 'walk-place',
  girl: 'walk-place',
  runner: 'run-around',
  jumper: 'jump',
  car: 'drive-around',
  bus: 'drive-around',
  truck: 'drive-around',
  train: 'drive-around',
  bicycle: 'drive-around',
  bike: 'drive-around',
  airplane: 'fly-around',
  plane: 'fly-around',
  helicopter: 'fly-around',
  rocket: 'fly-around',
  butterfly: 'fly-around',
  bird: 'fly-around',
  bee: 'fly-around',
  fish: 'swim-around',
  whale: 'swim-around',
  shark: 'swim-around',
  boat: 'swim-around',
  ship: 'swim-around',
  duck: 'swim-around',
  ball: 'jump',
  frog: 'jump',
  rabbit: 'jump',
  sun: 'spin',
  star: 'spin',
};

export function inferDefaultAnimation(item) {
  if (item?.defaultAnimation) return item.defaultAnimation;
  const base = String(item?.baseId || item?.name?.en || '')
    .toLowerCase()
    .trim();
  return DEFAULT_ANIM_BY_BASE[base] || 'none';
}

function getCharacterPalette(baseId, style) {
  const isLego = style === 'lego';
  const isMinecraft = style === 'minecraft';

  let shirt = '#2563EB';
  let pants = '#1E3A8A';
  let hair = '#78350F';
  let shoes = '#0F172A';

  if (baseId === 'runner') {
    shirt = '#EF4444';
    pants = '#1E293B';
    hair = '#451A03';
    shoes = '#F97316';
  } else if (baseId === 'jumper') {
    shirt = '#16A34A';
    pants = '#334155';
    hair = '#78350F';
    shoes = '#0F172A';
  }

  return {
    skin: isLego ? '#FACC15' : '#FDBA74',
    shirt,
    pants,
    hair,
    shoes,
    stroke: style === 'realistic' ? 'rgba(15,23,42,0.22)' : '#1E293B',
    strokeWidth: style === 'realistic' ? 2.5 : isMinecraft ? 2 : 5,
    blocky: isMinecraft || isLego,
    isLego,
    isMinecraft,
  };
}

/**
 * Builds an articulated Konva character rig inside a normalized 200x220 coordinate box,
 * scaled proportionally to fit (width x height).
 */
export function buildCharacterRig(Konva, {width, height, style = 'cartoon', baseId = 'person'}) {
  const pal = getCharacterPalette(baseId, style);
  const scaleX = width / 200;
  const scaleY = height / 220;

  // Root animPart is centered horizontally so horizontal flips (scaleX = -1) pivot cleanly
  const animPart = new Konva.Group({
    x: width / 2,
    y: height / 2,
    offsetX: width / 2,
    offsetY: height / 2,
    name: 'anim-part',
  });

  const rigScaleGroup = new Konva.Group({
    scaleX,
    scaleY,
  });

  // Ground shadow
  const shadow = new Konva.Ellipse({
    x: 100,
    y: 206,
    radiusX: 40,
    radiusY: 9,
    fill: 'rgba(15, 23, 42, 0.16)',
    name: 'char-shadow',
  });

  // Body pivot around waist center so squash/stretch & jump move the whole character cleanly
  const body = new Konva.Group({
    x: 100,
    y: 140,
    offsetX: 100,
    offsetY: 140,
    name: 'char-body',
  });

  const corner = pal.isMinecraft ? 2 : pal.isLego ? 5 : 14;

  const makeLeg = (name, hipX, darken = false) => {
    const leg = new Konva.Group({
      x: hipX,
      y: 138,
      name,
    });
    leg.add(
      new Konva.Rect({
        x: -11,
        y: 0,
        width: 22,
        height: 54,
        cornerRadius: corner,
        fill: pal.pants,
        stroke: pal.stroke,
        strokeWidth: pal.strokeWidth,
        opacity: darken ? 0.88 : 1,
      }),
    );
    leg.add(
      new Konva.Rect({
        x: -12,
        y: 46,
        width: 30,
        height: 14,
        cornerRadius: pal.isMinecraft ? 2 : 7,
        fill: pal.shoes,
        stroke: pal.stroke,
        strokeWidth: Math.max(2, pal.strokeWidth - 1),
      }),
    );
    return leg;
  };

  const makeArm = (name, shoulderX, darken = false) => {
    const arm = new Konva.Group({
      x: shoulderX,
      y: 94,
      name,
    });
    arm.add(
      new Konva.Rect({
        x: -9,
        y: 0,
        width: 18,
        height: 44,
        cornerRadius: pal.isMinecraft ? 2 : 9,
        fill: pal.shirt,
        stroke: pal.stroke,
        strokeWidth: pal.strokeWidth,
        opacity: darken ? 0.9 : 1,
      }),
    );
    arm.add(
      new Konva.Circle({
        x: 0,
        y: 48,
        radius: 9,
        fill: pal.skin,
        stroke: pal.stroke,
        strokeWidth: Math.max(2, pal.strokeWidth - 1),
      }),
    );
    return arm;
  };

  // Back limbs
  const backLeg = makeLeg('back-leg', 92, true);
  const backArm = makeArm('back-arm', 84, true);

  // Torso
  const torso = new Konva.Group({name: 'char-torso'});
  torso.add(
    new Konva.Rect({
      x: 72,
      y: 84,
      width: 56,
      height: 62,
      cornerRadius: pal.isMinecraft ? 3 : pal.isLego ? 8 : 18,
      fill: pal.shirt,
      stroke: pal.stroke,
      strokeWidth: pal.strokeWidth,
      shadowColor: style === 'realistic' ? 'rgba(15,23,42,0.22)' : 'transparent',
      shadowBlur: style === 'realistic' ? 10 : 0,
      shadowOffsetY: style === 'realistic' ? 4 : 0,
    }),
  );

  // Shirt accent stripe
  torso.add(
    new Konva.Rect({
      x: 76,
      y: 112,
      width: 48,
      height: 10,
      cornerRadius: 4,
      fill: 'rgba(255,255,255,0.24)',
    }),
  );

  // Head group pivoted at neck
  const head = new Konva.Group({
    x: 100,
    y: 82,
    name: 'char-head',
  });

  if (pal.isLego) {
    // Classic LEGO minifigure stud + rounded cylinder head
    head.add(
      new Konva.Rect({
        x: -11,
        y: -60,
        width: 22,
        height: 10,
        cornerRadius: 3,
        fill: pal.skin,
        stroke: pal.stroke,
        strokeWidth: pal.strokeWidth - 1,
      }),
    );
    head.add(
      new Konva.Rect({
        x: -24,
        y: -52,
        width: 48,
        height: 46,
        cornerRadius: 12,
        fill: pal.skin,
        stroke: pal.stroke,
        strokeWidth: pal.strokeWidth,
      }),
    );
  } else if (pal.isMinecraft) {
    // Blocky Minecraft voxel head + hair cap
    head.add(
      new Konva.Rect({
        x: -24,
        y: -52,
        width: 48,
        height: 48,
        cornerRadius: 2,
        fill: pal.skin,
        stroke: pal.stroke,
        strokeWidth: pal.strokeWidth,
      }),
    );
    head.add(
      new Konva.Rect({
        x: -24,
        y: -52,
        width: 48,
        height: 14,
        fill: pal.hair,
      }),
    );
  } else {
    // Cheerful cartoon / realistic rounded head + hair tuft
    head.add(
      new Konva.Circle({
        x: 0,
        y: -28,
        radius: 27,
        fill: pal.skin,
        stroke: pal.stroke,
        strokeWidth: pal.strokeWidth,
      }),
    );
    head.add(
      new Konva.Arc({
        x: 0,
        y: -31,
        innerRadius: 0,
        outerRadius: 27,
        angle: 175,
        rotation: 185,
        fill: pal.hair,
        stroke: pal.stroke,
        strokeWidth: Math.max(2, pal.strokeWidth - 1),
      }),
    );
  }

  // Cheerful eyes + smile facing right (+X)
  head.add(
    new Konva.Circle({x: 8, y: -28, radius: 4, fill: '#0F172A'}),
    new Konva.Circle({x: 9.5, y: -29.5, radius: 1.4, fill: '#FFFFFF'}),
    new Konva.Arc({
      x: 6,
      y: -19,
      innerRadius: 6,
      outerRadius: 8,
      angle: 120,
      rotation: 20,
      fill: '#0F172A',
    }),
  );

  // Front limbs
  const frontLeg = makeLeg('front-leg', 108, false);
  const frontArm = makeArm('front-arm', 114, false);

  body.add(backArm, backLeg, torso, head, frontLeg, frontArm);
  rigScaleGroup.add(shadow, body);
  animPart.add(rigScaleGroup);

  // Store fast direct references so 60fps Konva.Animation does zero tree lookups
  animPart.setAttr('rigParts', {
    shadow,
    body,
    head,
    backLeg,
    frontLeg,
    backArm,
    frontArm,
  });

  return animPart;
}

export function resetNodeAnimationPose(node) {
  const animPart = node.getAttr('animPart');
  if (!animPart) return;

  const baseX = animPart.getAttr('baseCenterX') ?? 0;
  const baseY = animPart.getAttr('baseCenterY') ?? 0;

  animPart.setAttrs({
    x: baseX,
    y: baseY,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
  });

  animPart.setAttr('animPauseOffsetSec', 0);

  const rig = animPart.getAttr('rigParts');
  if (rig) {
    rig.body.setAttrs({y: 140, rotation: 0, scaleX: 1, scaleY: 1});
    rig.head.setAttrs({y: 82, rotation: 0});
    rig.backLeg.rotation(0);
    rig.frontLeg.rotation(0);
    rig.backArm.rotation(0);
    rig.frontArm.rotation(0);
    rig.shadow.setAttrs({scaleX: 1, scaleY: 1, opacity: 1});
  }
}

export function applyNodeAnimationFrame(
  node,
  obj,
  elapsedSec,
  isPlaying,
  isDragging,
  isPausedHold = false,
  dt = 0,
) {
  const animPart = node.getAttr('animPart');
  if (!animPart) return false;

  const anim = obj?.data?.animation || 'none';
  if (!isPlaying || isDragging || anim === 'none') {
    if (animPart.getAttr('isDirtyAnim')) {
      resetNodeAnimationPose(node);
      animPart.setAttr('isDirtyAnim', false);
      return true;
    }
    return false;
  }

  if (isPausedHold) {
    if (dt > 0) {
      const prevOffset = animPart.getAttr('animPauseOffsetSec') || 0;
      animPart.setAttr('animPauseOffsetSec', prevOffset + dt);
    }
    return false;
  }

  animPart.setAttr('isDirtyAnim', true);

  const baseX = animPart.getAttr('baseCenterX') ?? 0;
  const baseY = animPart.getAttr('baseCenterY') ?? 0;
  const rig = animPart.getAttr('rigParts');

  // Slight deterministic phase per object id so multiple stickers don't march in robotic lockstep
  let phase = 0;
  for (let i = 0; i < obj.id.length; i++) {
    phase += obj.id.charCodeAt(i);
  }
  const pauseOffset = animPart.getAttr('animPauseOffsetSec') || 0;
  const t = elapsedSec - pauseOffset + (phase % 17) * 0.23;

  let dx = 0;
  let dy = 0;
  let rot = 0;
  let flipX = 1;
  let sx = 1;
  let sy = 1;

  if (rig) {
    // Articulated character animations
    let legSwing = 0;
    let armSwing = 0;
    let bodyY = 140;
    let bodyRot = 0;
    let bodyScaleX = 1;
    let bodyScaleY = 1;
    let headRot = 0;
    let shadowScale = 1;

    if (anim === 'walk-place' || anim === 'walk-around') {
      const cycle = t * 5.6;
      legSwing = Math.sin(cycle) * 30;
      armSwing = Math.sin(cycle) * 24;
      bodyY = 140 - Math.abs(Math.sin(cycle)) * 7;
      bodyRot = 3;
      headRot = Math.sin(cycle * 2) * 3;
      shadowScale = 1 - Math.abs(Math.sin(cycle)) * 0.1;

      if (anim === 'walk-around') {
        const patrol = t * 0.85;
        dx = Math.sin(patrol) * 210;
        dy = Math.sin(patrol * 2) * 22;
        flipX = Math.cos(patrol) >= 0 ? 1 : -1;
      }
    } else if (anim === 'run-place' || anim === 'run-around') {
      const cycle = t * 11.2;
      legSwing = Math.sin(cycle) * 52;
      armSwing = Math.sin(cycle) * 58;
      bodyY = 140 - Math.abs(Math.sin(cycle)) * 15;
      bodyRot = 13;
      headRot = -6 + Math.sin(cycle * 2) * 4;
      shadowScale = 1 - Math.abs(Math.sin(cycle)) * 0.22;

      if (anim === 'run-around') {
        const patrol = t * 1.45;
        dx = Math.sin(patrol) * 270;
        dy = Math.sin(patrol * 2) * 30;
        flipX = Math.cos(patrol) >= 0 ? 1 : -1;
      }
    } else if (anim === 'jump') {
      // 1.15-second jump cycle: crouch -> airborne leap -> landing squash
      const p = (t * 0.9) % 1;
      if (p < 0.18) {
        // Crouch anticipation
        const k = Math.sin((p / 0.18) * Math.PI);
        bodyScaleY = 1 - k * 0.14;
        bodyScaleX = 1 + k * 0.1;
        bodyY = 140 + k * 10;
        armSwing = k * 35;
        legSwing = k * 14;
      } else if (p < 0.78) {
        // Airborne parabolic arc
        const air = (p - 0.18) / 0.6;
        const height = Math.sin(air * Math.PI);
        bodyY = 140 - height * 82;
        shadowScale = Math.max(0.42, 1 - height * 0.55);
        // Raise arms joyfully overhead!
        rig.frontArm.rotation(-135 * height);
        rig.backArm.rotation(-145 * height);
        rig.frontLeg.rotation(-26 * height);
        rig.backLeg.rotation(26 * height);
        rig.body.setAttrs({y: bodyY, rotation: 0, scaleX: 0.96, scaleY: 1.06});
        rig.head.rotation(-6 * height);
        rig.shadow.setAttrs({scaleX: shadowScale, scaleY: shadowScale, opacity: shadowScale});
        animPart.setAttrs({x: baseX, y: baseY, rotation: 0, scaleX: 1, scaleY: 1});
        return true;
      } else {
        // Landing bounce
        const land = (p - 0.78) / 0.22;
        const k = Math.sin(land * Math.PI);
        bodyScaleY = 1 - k * 0.12;
        bodyScaleX = 1 + k * 0.1;
        bodyY = 140 + k * 8;
      }
    } else if (anim === 'drive-around') {
      const patrol = t * 1.1;
      dx = Math.sin(patrol) * 230;
      flipX = Math.cos(patrol) >= 0 ? 1 : -1;
      bodyY = 140 - Math.abs(Math.sin(t * 7)) * 8;
      legSwing = Math.sin(t * 7) * 32;
      armSwing = Math.sin(t * 7) * 28;
    } else if (anim === 'spin') {
      rot = (t * 140) % 360;
    }

    rig.frontLeg.rotation(legSwing);
    rig.backLeg.rotation(-legSwing);
    rig.frontArm.rotation(-armSwing);
    rig.backArm.rotation(armSwing);
    rig.body.setAttrs({
      y: bodyY,
      rotation: bodyRot,
      scaleX: bodyScaleX,
      scaleY: bodyScaleY,
    });
    rig.head.rotation(headRot);
    rig.shadow.setAttrs({
      scaleX: shadowScale,
      scaleY: shadowScale,
      opacity: shadowScale,
    });
    animPart.setAttrs({
      x: baseX + dx,
      y: baseY + dy,
      rotation: rot,
      scaleX: flipX,
      scaleY: 1,
    });
    return true;
  }

  // Regular image sticker animations (Car, Airplane, Fish, Butterfly, Ball, Sun, Star, etc.)
  if (anim === 'drive-around') {
    const patrol = t * 1.05;
    dx = Math.sin(patrol) * 250;
    dy = Math.sin(t * 16) * 2.5 + Math.sin(patrol * 2) * 10;
    rot = Math.sin(t * 9) * 2.5;
    flipX = Math.cos(patrol) >= 0 ? 1 : -1;
  } else if (anim === 'fly-around') {
    const patrol = t * 0.95;
    dx = Math.sin(patrol) * 240;
    dy = Math.sin(patrol * 2) * 68;
    const vx = Math.cos(patrol) * 240;
    const vy = Math.cos(patrol * 2) * 136;
    flipX = vx >= 0 ? 1 : -1;
    rot = Math.max(-18, Math.min(18, (vy / 260) * 16 * flipX));
  } else if (anim === 'swim-around') {
    const patrol = t * 0.72;
    dx = Math.sin(patrol) * 210;
    dy = Math.sin(t * 3.1) * 18;
    flipX = Math.cos(patrol) >= 0 ? 1 : -1;
    rot = Math.cos(t * 3.1) * 6 * flipX;
  } else if (anim === 'jump') {
    const bounce = Math.abs(Math.sin(t * 3.2));
    dy = -bounce * 68;
    const squash = bounce < 0.14 ? (0.14 - bounce) * 0.9 : 0;
    sy = 1 - squash;
    sx = 1 + squash * 0.7;
  } else if (anim === 'spin') {
    rot = (t * 85) % 360;
  }

  animPart.setAttrs({
    x: baseX + dx,
    y: baseY + dy,
    rotation: rot,
    scaleX: flipX * sx,
    scaleY: sy,
  });
  return true;
}

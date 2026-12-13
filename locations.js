// Original study rooms built with the installation's own block definitions.
// Facing the default camera along +Z, leave two free cells above the origin.
export function studyRooms(blocks) {
  const result = {};
  function layout(name, width, depth, ceiling, decorate) {
    const cells = new Map();
    function put(x, y, z, type) {
      const xyz = [x, y, z];
      cells.set(xyz.join(), {
        xyz,
        block: blocks[type],
        orientation: 0,
        active: true,
      });
    }
    for (let z = -depth; z <= depth; z++)
      for (let x = -width; x <= width; x++) {
        const side = Math.abs(x) === width;
        put(x, 0, z, side ? 75 : 5);
        if (ceiling) {
          put(x, ceiling, z, Math.abs(x) == 1 && z % 3 === 0 ? 55 : 75);
          if (side || Math.abs(z) === depth)
            for (let y = 1; y < ceiling; y++) put(x, y, z, y === 1 ? 75 : 81);
        }
        decorate(put, x, z, side);
      }
    if (cells.has("0,1,0") || cells.has("0,2,0")) throw Error(name);
    result[name] = cells;
  }
  layout("corridor", 2, 8, 4, (put, x, z, side) => {
    if (Math.abs(x) === 1) put(x, 0, z, 77);
    if (side) {
      put(x, 2, z, z % 4 === 0 ? 283 : 77);
      if (z % 4 === 0) put(x, 3, z, 5);
    }
  });
  layout("alert", 3, 5, 4, (put, x, z, side) => {
    if (Math.abs(x) <= 1) put(x, 4, z, 75);
    if (side || z === -5) {
      put(x, 2, z, (x + z) % 2 ? 282 : 76);
      put(x, 1, z, 5);
    }
    if (Math.abs(x) === 2) put(x, 0, z, z % 2 ? 75 : 79);
  });
  layout("hangar", 7, 8, 7, (put, x, z, side) => {
    if (Math.abs(x) === 3 || Math.abs(z) === 6) put(x, 0, z, 79);
    if (side && z % 3 === 0)
      for (let y = 1; y < 7; y++) put(x, y, z, y === 4 ? 55 : 5);
    if (Math.abs(x) >= 4 && z < 0 && z % 3 !== 0)
      for (let y = 1; y <= 1 + (Math.abs(x) % 2); y++)
        put(x, y, z, z < -3 ? 426 : 77);
    if (Math.abs(x) === 3 && z === -4) put(x, 3, z, 55);
    if (z === -8 && Math.abs(x) <= 5)
      for (let y = 1; y < 7; y++) {
        const frame = Math.abs(x) === 5;
        const paint = frame
          ? y % 2
            ? 79
            : 75
          : y === 6
            ? 283
            : x === 0
              ? 75
              : y === 1
                ? 79
                : y === 4
                  ? 81
                  : 5;
        put(x, y, z, paint);
        if (Math.abs(x) === 4 && y === 3) put(x, y, z, 55);
      }
  });
  layout("engine", 4, 5, 5, (put, x, z) => {
    if (Math.abs(x) === 2) put(x, 0, z, 79);
    if (Math.abs(x) === 3 && z % 2 === 0)
      for (let y = 1; y < 5; y++)
        put(x, y, z, y === 2 ? 497 : y === 3 ? 56 : 75);
    if (x === 0 && z === -4)
      for (let y = 1; y < 5; y++) put(x, y, z, y === 2 ? 1 : 283);
  });
  layout("cockpit", 3, 3, 0, (put, x, z, side) => {
    if (side || z === -3) {
      put(x, 1, z, z === -3 && Math.abs(x) < 3 ? 479 : 77);
      if (Math.abs(x) === 3 && Math.abs(z) === 3)
        for (let y = 2; y <= 4; y++) put(x, y, z, 5);
    }
    if (Math.abs(x) <= 2)
      put(x, 4, z, Math.abs(x) === 1 && z % 3 === 0 ? 283 : 75);
    if (Math.abs(x) === 1 && z === -2) put(x, 1, z, 479);
    if (Math.abs(x) === 2 && z === -3) {
      put(x, 2, z, 5);
      put(x, 3, z, 75);
    }
    if (x === 0 && z === -3) put(x, 1, z, 283);
  });
  layout("space", 4, 4, 0, (put, x, z, side) => {
    if (side || Math.abs(z) === 4) put(x, 0, z, (x + z) % 4 === 0 ? 55 : 75);
    if (x === -3 && z === -3)
      for (let y = 1; y < 6; y++) put(x, y, z, y === 5 ? 282 : 5);
  });
  return result;
}

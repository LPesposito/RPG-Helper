/* global CANNON */

export const world = new CANNON.World();
world.gravity.set(0, -34, 0);
world.broadphase = new CANNON.NaiveBroadphase();
world.solver.iterations = 18;
world.allowSleep = true;

export const dicePhysicsMat = new CANNON.Material('diceMat');
export const boardPhysicsMat = new CANNON.Material('boardMat');
export const wallPhysicsMat = new CANNON.Material('wallMat');

world.addContactMaterial(new CANNON.ContactMaterial(dicePhysicsMat, boardPhysicsMat, {
  friction: 0.38,
  restitution: 0.48
}));

world.addContactMaterial(new CANNON.ContactMaterial(dicePhysicsMat, wallPhysicsMat, {
  friction: 0.15,
  restitution: 0.65 // Alta restituição nas bordas para impedir dados presos nas paredes
}));

world.addContactMaterial(new CANNON.ContactMaterial(dicePhysicsMat, dicePhysicsMat, {
  friction: 0.25,
  restitution: 0.52
}));

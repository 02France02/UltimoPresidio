/* ================================================================== PROFILE: loadout, XP, unlocks */
// Loadout: the weapons (ids of W) in the 4 slots at the start of a match; null = empty slot.
function loadout(){return ['rifle','pistol','knife',null];}
// Called on every player when the match starts / the player re-enters: fills MOD (see 42-player.js) from class and perks.
function applyClass(){resetMod();}
// Something worth XP happened to the local player: type = 'kill' 'head' 'obj' 'win' 'wave' ...
function award(type,xp,label){}
// Active ability of the class (key F, touch button, VR).
function useSkill(){}
// End of the match: what the local player earns; the end screen shows it. r = result of endMatch()
function matchReward(r){return null;}

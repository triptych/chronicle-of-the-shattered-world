export const MATERIALS={timber:{name:'Heartwood',tier:1},stone:{name:'Riverstone',tier:1},ore:{name:'Ironbloom Ore',tier:1},crystal:{name:'Memory Crystal',tier:2},essence:{name:'Echo Essence',tier:2},fiber:{name:'Silkgrass Fiber',tier:1},parts:{name:'Clockwork Parts',tier:2}};
export const WEAPONS={
  wayfarer_blade:{name:'Wayfarer Blade',family:'shortblade',level:1,attack:28,branches:['gale_sabre','rootfang']},
  gale_sabre:{name:'Gale Sabre',family:'shortblade',level:2,attack:43,branches:['stormglass']},
  rootfang:{name:'Rootfang',family:'shortblade',level:2,attack:46,branches:['thorn_crown']},
  stormglass:{name:'Stormglass',family:'shortblade',level:3,attack:67,branches:[]},
  thorn_crown:{name:'Thorn Crown',family:'shortblade',level:3,attack:72,branches:[]}
};
export const EVOLUTIONS={
  gale_sabre:{xp:80,cost:{crystal:2,essence:1}},
  rootfang:{xp:80,cost:{ore:3,fiber:2}},
  stormglass:{xp:180,cost:{crystal:5,essence:4,parts:2}},
  thorn_crown:{xp:180,cost:{ore:5,fiber:4,essence:2}}
};
export const RECIPES={
  healing_broth:{name:'Sunroot Broth',cost:{fiber:2,essence:1},output:{item:'sunroot_broth',qty:1}},
  lumen_bomb:{name:'Lumen Bomb',cost:{crystal:2,parts:1},output:{item:'lumen_bomb',qty:2}},
  lumen_lens:{name:'Lumen Lens',cost:{crystal:3,parts:2,essence:2},output:{item:'lumen_lens',qty:1}}
};
export const BUILDINGS={
  cottage:{name:'Hearth Cottage',w:2,h:2,cost:{timber:8,stone:2},appeal:5,service:'resident-home'},
  workshop:{name:'Tinker Workshop',w:3,h:2,cost:{timber:10,ore:4,parts:2},appeal:3,service:'crafting'},
  garden:{name:'Memory Garden',w:2,h:2,cost:{timber:3,fiber:5,essence:1},appeal:8,service:'gathering'},
  archive:{name:'Village Archive',w:3,h:3,cost:{timber:8,stone:8,crystal:2},appeal:6,service:'fieldbook'}
};
export const PHOTO_MOTIFS=[
  {id:'windmill',tags:['motion','wood','wind']},{id:'waystone',tags:['memory','crystal','ancient']},
  {id:'brassbird',tags:['clockwork','flight','brass']},{id:'moonflower',tags:['flora','glow','essence']},
  {id:'forestrune',tags:['ancient','geometry','memory']},{id:'starbloom',tags:['flora','glow','essence']},{id:'vaultsigil',tags:['ancient','memory','geometry']}
];
export const INVENTIONS={lumen_lens:{name:'Lumen Lens',tags:['memory','glow','crystal'],cost:{crystal:3,parts:2}},windup_lure:{name:'Wind-up Lure',tags:['clockwork','flight','brass'],cost:{parts:3,fiber:2}},rootfinder:{name:'Rootfinder',tags:['flora','ancient','wood'],cost:{timber:2,essence:2}}};
export const FISH=[
  {id:'silverfin',name:'Silverfin',rarity:1,weight:48},{id:'reedcarp',name:'Reed Carp',rarity:1,weight:30},
  {id:'moonperch',name:'Moon Perch',rarity:2,weight:16},{id:'glasskoi',name:'Glass Koi',rarity:3,weight:6}
];

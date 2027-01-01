const termos = {
  Idle:'Repouso', Idle_Combat:'Guarda', Cheer:'Comemorar', Interact:'Interagir', Walking:'Caminhar',
  Walking_Backwards:'Andar para trás', Walking_D_Skeletons:'Marcha de esqueleto', Running:'Correr',
  Running_Strafe_Left:'Correr para a esquerda', Running_Strafe_Right:'Correr para a direita',
  Jump_Full_Long:'Salto longo', Jump_Full_Short:'Salto curto', Jump_Start:'Impulso',
  Jump_Idle:'No ar', Jump_Land:'Pouso', PickUp:'Pegar objeto', Use_Item:'Usar item', Throw:'Arremessar',
  Spellcast_Long:'Feitiço longo', Spellcast_Raise:'Erguer magia', Spellcast_Shoot:'Lançar feitiço',
  Spellcast_Summon:'Invocar', Spellcasting:'Conjurar', Block:'Bloquear', Blocking:'Manter bloqueio',
  Block_Attack:'Contra-atacar', Block_Hit:'Receber impacto no escudo', Hit:'Receber impacto',
  Dodge_Backward:'Esquiva para trás', Dodge_Forward:'Esquiva para frente', Dodge_Left:'Esquiva à esquerda',
  Dodge_Right:'Esquiva à direita', Unarmed_Idle:'Repouso sem arma', Unarmed_Pose:'Pose sem arma',
  Unarmed_Melee_Attack_Kick:'Chute', Unarmed_Melee_Attack_Punch:'Soco', 'T-Pose':'Pose em T',
  Death:'Queda', Death_A_Pose:'Caído · A', Death_B_Pose:'Caído · B', Death_C_Pose:'Caído · C',
  Death_C_Skeletons:'Desmontar', Death_C_Skeletons_Resurrect:'Ressuscitar',
  Spawn_Air:'Aparecer no ar', Spawn_Ground:'Surgir do chão', Spawn_Ground_Skeletons:'Surgir do chão · esqueleto',
  Taunt:'Provocar', Taunt_Longer:'Provocação longa', Lie_Down:'Deitar', Lie_Idle:'Descansar deitado',
  Lie_Pose:'Pose deitada', Lie_StandUp:'Levantar do chão', Skeleton_Inactive_Standing_Pose:'Inativo em pé',
  Skeletons_Inactive_Floor_Pose:'Inativo no chão', Skeletons_Awaken_Floor:'Acordar no chão',
  Skeletons_Awaken_Floor_Long:'Acordar devagar', Skeletons_Awaken_Standing:'Despertar em pé',
  Melee_Attack_Chop:'Golpe vertical', Melee_Attack_Jump_Chop:'Golpe no salto',
  Melee_Attack_Slice_Diagonal:'Corte diagonal', Melee_Attack_Slice_Horizontal:'Corte horizontal',
  Melee_Attack_Slice:'Corte', Melee_Attack_Stab:'Estocada', Melee_Attack_Spin:'Giro',
  Melee_Attack_Spinning:'Giro contínuo', Melee_Idle:'Guarda', Ranged_Aiming:'Mirar',
  Ranged_Reload:'Recarregar', Ranged_Shoot:'Disparar', Ranged_Shooting:'Disparo contínuo',
}
const formas={ '1H':'uma mão','2H':'duas mãos',Dualwield:'duas armas' }
export function traduzir(nome){
  if(termos[nome])return termos[nome]
  const sentar=nome.match(/^Sit_(Chair|Floor)_(Down|Idle|Pose|StandUp)$/)
  if(sentar){
    const local=sentar[1]==='Chair'?'cadeira':'chão'
    return ({Down:'Sentar',Idle:'Descansar',Pose:'Pose sentada',StandUp:'Levantar'})[sentar[2]]+' · '+local
  }
  const partes=nome.match(/^(1H|2H|Dualwield)_(.+)/)
  if(partes)return (termos[partes[2]]||partes[2].replaceAll('_',' '))+' · '+formas[partes[1]]
  const variante=nome.match(/^(.+)_([ABC])$/)
  if(variante&&termos[variante[1]])return termos[variante[1]]+' · '+variante[2]
  return nome.replaceAll('_',' ')
}
export const equipamentos={
  '1H_Sword':'Espada curta','2H_Sword':'Espada longa','1H_Sword_Offhand':'Segunda espada',
  Badge_Shield:'Escudo com brasão',Rectangle_Shield:'Escudo retangular',Round_Shield:'Escudo redondo',Spike_Shield:'Escudo de pontas',
  '1H_Axe':'Machado curto','2H_Axe':'Machado longo','1H_Axe_Offhand':'Segundo machado',
  Barbarian_Round_Shield:'Escudo redondo',Mug:'Caneca',Knife:'Adaga',Knife_Offhand:'Segunda adaga',
  '1H_Crossbow':'Besta curta','2H_Crossbow':'Besta longa',Throwable:'Bomba',
  Spellbook:'Grimório fechado',Spellbook_open:'Grimório aberto','1H_Wand':'Varinha','2H_Staff':'Cajado',
}

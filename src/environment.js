import {motorYacht} from './yacht.js';
import {dockCrew} from './crew.js';
import {terminal} from './terminal.js';
import {fleet} from './trucks.js';
import {cargoKit,workingCargo,deckCones} from './cargo.js';
import {vessel} from './decks.js';

export function port(scene,slice,full,sim,wake){
  const kit=cargoKit(wake),active=workingCargo(kit,slice,sim);
  const cones=deckCones(slice);
  const ship=vessel(kit,full,slice,sim);
  const yard=terminal(kit,slice,full,sim,wake);
  const vehicles=fleet(kit,slice,full,sim);
  const crew=dockCrew(full,ship.boat),yacht=motorYacht(slice,sim);
  return {boat:ship.boat,kit,
    section(cut,monitor){active.section(cut,monitor);ship.section(cut,monitor);yard.section(cut);vehicles.section(cut)},
    update(t,time){
      ship.update(t,time);yard.update();vehicles.update(time);
      active(t,time);cones(t,sim.state);
      yacht(t,time);crew(sim.state);
    }
  };
}

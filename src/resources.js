// In source builds the resources are ES modules. The standalone packer
// streams working-bay lighting first and the large desktop maps at the end.
// Neither path fetches assets from a third party.
import sky from './sky-data.js';
import yard from './apron-data.js';
import shade from './yard-shadows-data.js';
import atlas from './liveries-data.js';
import {bakes} from './bake-data.js';
import {takes} from './voice-data.js';
export const resources=typeof CRANE_PACKED==='undefined'?
  {sky,yard,shade,atlas,bakes,takes}:window.__berthAssets;

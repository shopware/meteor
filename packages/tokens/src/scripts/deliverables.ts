import { GenerateDeliverables } from '../GenerateDeliverables.js';
import { HardDiskFileSystem } from '../common/infrastructure/file-system/HardDiskFileSystem.js';

new GenerateDeliverables(new HardDiskFileSystem()).execute();

console.log('Deliverables generated from the dictionaries on disk');

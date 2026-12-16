import { MemoryConfigSchemaApi } from './MemoryConfigSchemaApi';
import { appSchema } from './schemas';

/** The config schema API of the app. The page with the keys also gives it other schemas. */
export const schemaApi = new MemoryConfigSchemaApi(appSchema);

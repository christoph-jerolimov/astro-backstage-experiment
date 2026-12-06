import {
  apiEntityV1alpha1Validator,
  componentEntityV1alpha1Validator,
  domainEntityV1alpha1Validator,
  EntityPolicies,
  FieldFormatEntityPolicy,
  groupEntityV1alpha1Validator,
  locationEntityV1alpha1Validator,
  NoForeignRootFieldsEntityPolicy,
  resourceEntityV1alpha1Validator,
  SchemaValidEntityPolicy,
  systemEntityV1alpha1Validator,
  userEntityV1alpha1Validator,
  type Entity,
} from '@backstage/catalog-model';
import { templateEntityV1beta3Validator } from '@backstage/plugin-scaffolder-common';

/** The rules for all entities: the fields of the envelope, and the format of names and tags. */
const policy = EntityPolicies.allOf([
  new NoForeignRootFieldsEntityPolicy(),
  new SchemaValidEntityPolicy(),
  new FieldFormatEntityPolicy(),
]);

/** The rules for the kinds that Backstage knows, and for the templates of the scaffolder. */
const kinds = [
  apiEntityV1alpha1Validator,
  componentEntityV1alpha1Validator,
  domainEntityV1alpha1Validator,
  groupEntityV1alpha1Validator,
  locationEntityV1alpha1Validator,
  resourceEntityV1alpha1Validator,
  systemEntityV1alpha1Validator,
  userEntityV1alpha1Validator,
  templateEntityV1beta3Validator,
];

/** The long link to the documentation at the end of some messages is of no use in a post. */
function short(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/\s*To learn more about catalog file format.*$/, '');
}

/**
 * Checks an entity with the validators of Backstage, the ones that the catalog backend uses
 * when it reads a file. Throws with the message of the first rule that the entity breaks.
 */
export async function validateEntity(entity: Entity): Promise<void> {
  const name = `${entity.kind} ${entity.metadata.name}`;
  try {
    await policy.enforce(entity);
  } catch (error) {
    throw new Error(`${name}: ${short(error)}`);
  }
  for (const validator of kinds) {
    let known: boolean;
    try {
      // A validator answers `false` for an entity of another kind.
      known = await validator.check(entity);
    } catch (error) {
      throw new Error(`${name}: ${short(error)}`);
    }
    if (known) return;
  }
  throw new Error(`${name}: the catalog has no kind ${entity.kind} with ${entity.apiVersion}`);
}

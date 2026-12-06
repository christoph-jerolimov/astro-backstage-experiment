# Deployments

Every change on the main branch is deployed to the test environment. A deployment to
production starts with a tag:

```sh
git tag v1.42.0
git push origin v1.42.0
```

| Environment | Starts with          | Takes      |
| :---------- | :------------------- | :--------- |
| Test        | A merge to `main`    | 5 minutes  |
| Production  | A tag like `v1.42.0` | 15 minutes |

## Rollbacks

Deploy the previous tag again. The database migrations are backwards compatible for one
release. See the [runbook](runbook.md#the-api-answers-with-500) when a rollback does not
help.

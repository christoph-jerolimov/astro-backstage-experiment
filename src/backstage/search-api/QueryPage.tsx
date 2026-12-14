import { useApi } from '@backstage/frontend-plugin-api';
import type { SearchQuery, SearchResultSet } from '@backstage/plugin-search-common';
import { searchApiRef } from '@backstage/plugin-search-react';
import { Box, Button, Flex, Select, TextField } from '@backstage/ui';
import { useEffect, useState, type FormEvent } from 'react';
import { QueryLogList } from './QueryLogList';
import { ResultList } from './ResultList';

const ANY = 'any';
const typeOptions = [ANY, 'software-catalog', 'faq'].map((value) => ({ value, label: value }));
const ownerOptions = [ANY, 'team-web', 'team-backend'].map((value) => ({ value, label: value }));
const limitOptions = ['2', '25'].map((value) => ({ value, label: value }));

/** Calls the search API without a component of the search plugin. */
export function QueryPage() {
  const searchApi = useApi(searchApiRef);
  const [term, setTerm] = useState('');
  const [type, setType] = useState(ANY);
  const [owner, setOwner] = useState(ANY);
  const [pageLimit, setPageLimit] = useState('2');
  const [resultSet, setResultSet] = useState<SearchResultSet>();

  const search = async (pageCursor?: string) => {
    const query: SearchQuery = {
      term,
      // The types of the documents to search, all types without it.
      types: type === ANY ? undefined : [type],
      // Fields of the documents and the values that they must have.
      filters: owner === ANY ? undefined : { owner },
      pageLimit: Number(pageLimit),
      // The cursor of the last answer, the first page without it.
      pageCursor,
    };
    setResultSet(await searchApi.query(query));
  };

  // The first query, with an empty term: it matches all documents.
  useEffect(() => {
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    search();
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        <form onSubmit={submit}>
          <Flex gap="3" align="end">
            <TextField label="Term" size="small" value={term} onChange={setTerm} />
            <Select
              label="Type"
              size="small"
              options={typeOptions}
              value={type}
              onChange={(value) => setType(String(value))}
            />
            <Select
              label="Owner"
              size="small"
              options={ownerOptions}
              value={owner}
              onChange={(value) => setOwner(String(value))}
            />
            <Select
              label="Page limit"
              size="small"
              options={limitOptions}
              value={pageLimit}
              onChange={(value) => setPageLimit(String(value))}
            />
            <Button type="submit" size="small" variant="primary">
              Query
            </Button>
          </Flex>
        </form>
        {resultSet && (
          <ResultList
            resultSet={resultSet}
            onPreviousPage={
              resultSet.previousPageCursor ? () => search(resultSet.previousPageCursor) : undefined
            }
            onNextPage={
              resultSet.nextPageCursor ? () => search(resultSet.nextPageCursor) : undefined
            }
          />
        )}
        <QueryLogList />
      </Flex>
    </Box>
  );
}

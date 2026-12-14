import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiFolderLine } from '@remixicon/react';
import { useState } from 'react';
import { ConfirmDialog, NameDialog, NewFileDialog } from './dialogs';
import { deleteFile, initialFiles, renameFile, type File } from './files';

export function FilesPage() {
  const dialogApi = useApi(coreApis.dialog);
  const [files, setFiles] = useState(initialFiles);
  // What the last dialog answered, to make the result visible in the page.
  const [result, setResult] = useState<string>();

  const remove = async (file: File) => {
    // `open` takes a component and renders it with the handle of the dialog. The handle
    // is how the dialog answers: `result()` waits for the value that it closes with.
    const confirmed = await dialogApi
      .open<boolean>(({ dialog }) => (
        <ConfirmDialog
          dialog={dialog}
          title={`Delete ${file.name}?`}
          text="The file is gone for good."
        />
      ))
      .result();
    setResult(JSON.stringify(confirmed));
    if (confirmed) setFiles((current) => deleteFile(current, file.name));
  };

  const rename = async (file: File) => {
    const name = await dialogApi
      .open<string | undefined>(({ dialog }) => (
        <NameDialog dialog={dialog} title={`Rename ${file.name}`} files={files} name={file.name} />
      ))
      .result();
    setResult(JSON.stringify(name) ?? 'undefined');
    if (name) setFiles((current) => renameFile(current, file.name, name));
  };

  const create = async () => {
    const dialog = dialogApi.open<File | undefined>(({ dialog: handle }) => (
      <NewFileDialog dialog={handle} files={files} />
    ));
    // The promise resolves when the second step closes the dialog, or a step cancels it.
    const file = await dialog.result();
    setResult(JSON.stringify(file) ?? 'undefined');
    if (file) setFiles((current) => [...current, file]);
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <ul aria-label="Files" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {files.map((file) => (
            <li key={file.name} style={{ padding: '6px 0' }}>
              <Flex align="center" gap="3">
                <Text as="span" weight="bold" style={{ minWidth: 150 }}>
                  {file.name}
                </Text>
                <Text as="span" color="secondary" style={{ minWidth: 60 }}>
                  {file.kind}
                </Text>
                <Button
                  size="small"
                  variant="secondary"
                  aria-label={`Rename ${file.name}`}
                  onPress={() => rename(file)}
                >
                  Rename
                </Button>
                <Button
                  size="small"
                  variant="secondary"
                  destructive
                  aria-label={`Delete ${file.name}`}
                  onPress={() => remove(file)}
                >
                  Delete
                </Button>
              </Flex>
            </li>
          ))}
        </ul>
        <Flex>
          <Button variant="primary" onPress={create}>
            New file
          </Button>
        </Flex>
        <Text as="p" role="status">
          {result === undefined
            ? 'No dialog was closed so far.'
            : `The result of the last dialog: ${result}`}
        </Text>
      </Flex>
    </Box>
  );
}

export const filesPlugin = createFrontendPlugin({
  pluginId: 'files',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/',
        title: 'Files',
        icon: <RiFolderLine />,
        routeRef: createRouteRef(),
        loader: async () => <FilesPage />,
      },
    }),
  ],
});

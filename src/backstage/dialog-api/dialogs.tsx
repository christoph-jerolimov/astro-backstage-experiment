import type { DialogApiDialog } from '@backstage/frontend-plugin-api';
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
  Flex,
  Radio,
  RadioGroup,
  Text,
  TextField,
} from '@backstage/ui';
import { useState, type FormEvent } from 'react';
import { checkName, type File } from './files';

/** A question with two answers. The result of the dialog is `true` for a yes. */
export function ConfirmDialog(props: {
  dialog: DialogApiDialog<boolean>;
  title: string;
  text: string;
}) {
  const { dialog, title, text } = props;
  return (
    // The dialog API renders this element as it is. The component brings the whole dialog,
    // and closes it also for the Escape key and a click next to it.
    <Dialog isOpen isDismissable width={420} onOpenChange={(open) => !open && dialog.close(false)}>
      <DialogHeader>{title}</DialogHeader>
      <DialogBody>
        <Text as="p">{text}</Text>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onPress={() => dialog.close(false)}>
          Cancel
        </Button>
        <Button variant="primary" destructive onPress={() => dialog.close(true)}>
          Delete
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

/**
 * Asks for a name. The result type has `undefined`, so `close()` without a result is
 * allowed: that is the answer of a user who cancels.
 */
export function NameDialog(props: {
  dialog: DialogApiDialog<string | undefined>;
  title: string;
  files: File[];
  name?: string;
}) {
  const { dialog, title, files } = props;
  const [input, setInput] = useState(props.name ?? '');
  const [problem, setProblem] = useState<string>();

  const save = (event: FormEvent) => {
    event.preventDefault();
    const checked = checkName(files, input);
    // A dialog stays open until its component closes it, here only with a valid name.
    if (checked.name) dialog.close(checked.name);
    else setProblem(checked.problem);
  };

  return (
    <Dialog isOpen isDismissable width={420} onOpenChange={(open) => !open && dialog.close()}>
      <DialogHeader>{title}</DialogHeader>
      <form onSubmit={save}>
        <DialogBody>
          <Flex direction="column" gap="2">
            <TextField label="Name" value={input} onChange={setInput} autoFocus />
            {problem && (
              <Text as="p" color="danger" role="alert">
                {problem}
              </Text>
            )}
          </Flex>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onPress={() => dialog.close()}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Save
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

/**
 * The first step of a dialog with two steps. **Next** does not close the dialog: `update`
 * replaces what it shows, and the promise of the result stays the same.
 */
export function NewFileDialog(props: { dialog: DialogApiDialog<File | undefined>; files: File[] }) {
  const { dialog, files } = props;
  const [input, setInput] = useState('');
  const [problem, setProblem] = useState<string>();

  const next = (event: FormEvent) => {
    event.preventDefault();
    const { name, problem: found } = checkName(files, input);
    if (name) dialog.update(<KindStep dialog={dialog} name={name} />);
    else setProblem(found);
  };

  return (
    <Dialog isOpen isDismissable width={420} onOpenChange={(open) => !open && dialog.close()}>
      <DialogHeader>New file, step 1 of 2</DialogHeader>
      <form onSubmit={next}>
        <DialogBody>
          <Flex direction="column" gap="2">
            <TextField label="Name" value={input} onChange={setInput} autoFocus />
            {problem && (
              <Text as="p" color="danger" role="alert">
                {problem}
              </Text>
            )}
          </Flex>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onPress={() => dialog.close()}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Next
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

function KindStep(props: { dialog: DialogApiDialog<File | undefined>; name: string }) {
  const { dialog, name } = props;
  const [kind, setKind] = useState<File['kind']>('text');
  return (
    <Dialog isOpen isDismissable width={420} onOpenChange={(open) => !open && dialog.close()}>
      <DialogHeader>New file, step 2 of 2</DialogHeader>
      <DialogBody>
        <RadioGroup
          label={`What is ${name}?`}
          value={kind}
          onChange={(value) => setKind(value as File['kind'])}
        >
          <Radio value="text">A text</Radio>
          <Radio value="table">A table</Radio>
        </RadioGroup>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onPress={() => dialog.close()}>
          Cancel
        </Button>
        <Button variant="primary" onPress={() => dialog.close({ name, kind })}>
          Create
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

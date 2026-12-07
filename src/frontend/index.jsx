import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Stack,
  Strong,
  Text,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const formatDate = (iso) => (iso ? iso.slice(0, 10) : '');

const App = () => {
  const [state, setState] = useState(null); // { issueKey, pending, decisions }
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = async () => {
    setState(await invoke('getState'));
  };

  useEffect(() => {
    load().catch((err) => setNote(`Could not load: ${err?.message || err}`));
  }, []);

  // Run a backend function, show errors in the panel instead of failing silently.
  const run = async (fn) => {
    setBusy(true);
    setNote('');
    try {
      await fn();
    } catch (err) {
      setNote(`Something went wrong: ${err?.message || err}`);
    } finally {
      setBusy(false);
    }
  };

  // Save / Dismiss update the screen locally, because the stored list can lag a few seconds.
  const save = (item) =>
    run(async () => {
      const { decision } = await invoke('save', { commentId: item.commentId });
      setState((s) => ({
        ...s,
        pending: s.pending.filter((p) => p.commentId !== item.commentId),
        decisions: decision ? [decision, ...s.decisions] : s.decisions,
      }));
    });

  const dismiss = (item) =>
    run(async () => {
      await invoke('dismiss', { commentId: item.commentId });
      setState((s) => ({
        ...s,
        pending: s.pending.filter((p) => p.commentId !== item.commentId),
      }));
    });

  const scan = () =>
    run(async () => {
      const { added, message } = await invoke('scan');
      setNote(message);
      setState((s) => ({
        ...s,
        pending: [
          ...s.pending,
          ...added.filter((a) => !s.pending.some((p) => p.commentId === a.commentId)),
        ],
      }));
    });

  const handoff = () =>
    run(async () => {
      const { message } = await invoke('handoff');
      setNote(message);
    });

  if (!state) {
    return <Text>{note || 'Loading…'}</Text>;
  }

  return (
    <Stack space="space.200">
      {note ? (
        <SectionMessage appearance="information">
          <Text>{note}</Text>
        </SectionMessage>
      ) : null}

      {state.pending.length > 0 ? (
        <Stack space="space.100">
          <Heading size="small">Possible decisions: save them?</Heading>
          {state.pending.map((item) => (
            <SectionMessage key={item.commentId} appearance="warning">
              <Stack space="space.100">
                <Text>
                  <Strong>{item.decision}</Strong>
                </Text>
                {item.reason ? <Text>Why: {item.reason}</Text> : null}
                <Text>
                  From {item.author}, {formatDate(item.commentedAt)}
                </Text>
                <Inline space="space.100">
                  <Button appearance="primary" isDisabled={busy} onClick={() => save(item)}>
                    Save decision
                  </Button>
                  <Button isDisabled={busy} onClick={() => dismiss(item)}>
                    Dismiss
                  </Button>
                </Inline>
              </Stack>
            </SectionMessage>
          ))}
        </Stack>
      ) : null}

      <Stack space="space.100">
        <Heading size="small">Decisions on this ticket</Heading>
        {state.decisions.length === 0 ? (
          <Text>No saved decisions yet.</Text>
        ) : (
          state.decisions.map((d) => (
            <Stack key={d.commentId} space="space.050">
              <Inline space="space.100">
                <Lozenge appearance="success">Decision</Lozenge>
                <Text>
                  <Strong>{d.decision}</Strong>
                </Text>
              </Inline>
              {d.reason ? <Text>Why: {d.reason}</Text> : null}
              <Text>
                {d.author}, {formatDate(d.commentedAt)}
              </Text>
            </Stack>
          ))
        )}
      </Stack>

      <Inline space="space.100">
        <Button isDisabled={busy} onClick={scan}>
          Scan comments
        </Button>
        <Button isDisabled={busy} onClick={handoff}>
          Write handoff brief
        </Button>
        <Button isDisabled={busy} onClick={() => run(load)}>
          Refresh
        </Button>
      </Inline>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

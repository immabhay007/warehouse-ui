import { useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { api, ApiError } from "./api";

interface Props {
  open: boolean;
  locationCode: string;
  palletNumber: string;
  onClose: () => void;
  onUnloaded: () => void;
}

export default function UnloadConfirm({
  open,
  locationCode,
  palletNumber,
  onClose,
  onUnloaded,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setError(null);
    setBusy(true);
    try {
      await api("/api/unload/", {
        method: "POST",
        body: JSON.stringify({ location: locationCode }),
      });
      onUnloaded();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to unload pallet.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Unload pallet {palletNumber}?</DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <DialogContentText>
          The shuttle will return <strong>{palletNumber}</strong> from <strong>{locationCode}</strong> to A1,
          and the pallet will leave warehouse stock. This cannot be undone.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button
          onClick={confirm}
          variant="contained"
          color="warning"
          disabled={busy}
          data-testid="unload-confirm"
        >
          {busy ? "Unloading…" : "Unload"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
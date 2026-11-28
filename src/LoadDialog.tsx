import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import { api, ApiError } from "./api";
import { LocationDto } from "./types";

interface Props {
  open: boolean;
  onClose: () => void;
  onLoaded: (palletNumber: string) => void;
  locations: LocationDto[];
}

interface FieldErrors {
  pallet_number?: string;
  barcode?: string;
  item_name?: string;
  quantity?: string;
  destination?: string;
}

export default function LoadDialog({ open, onClose, onLoaded, locations }: Props) {
  const [palletNumber, setPalletNumber] = useState("");
  const [barcode, setBarcode] = useState("");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [destination, setDestination] = useState("");
  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Reset on open and snapshot free locations (stable during editing)
  useEffect(() => {
    if (!open) return;
    setPalletNumber("");
    setBarcode("");
    setItemName("");
    setQuantity("");
    setDestination("");
    setErrors({});
    setGeneralError(null);
    setAvailableLocations(
      locations
        .filter((l) => !l.is_transfer && !l.pallet)
        .map((l) => l.code)
        .sort(),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function validate(): boolean {
    const next: FieldErrors = {};
    if (!palletNumber.trim()) next.pallet_number = "Required";
    if (!barcode.trim()) next.barcode = "Required";
    if (!itemName.trim()) next.item_name = "Required";
    const qty = Number(quantity);
    if (!quantity.trim()) next.quantity = "Required";
    else if (!Number.isInteger(qty) || qty < 1) next.quantity = "Must be a positive integer";
    if (!destination) next.destination = "Pick a free storage location";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    setGeneralError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      await api("/api/load/", {
        method: "POST",
        body: JSON.stringify({
          pallet_number: palletNumber.trim(),
          barcode: barcode.trim(),
          item_name: itemName.trim(),
          quantity: Number(quantity),
          destination,
        }),
      });
      onLoaded(palletNumber.trim());
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === "object") {
        const data = err.data as Record<string, unknown>;
        const next: FieldErrors = {};
        let fieldErrorMatched = false;
        for (const k of ["pallet_number", "barcode", "item_name", "quantity", "destination"]) {
          if (k in data) {
            const v = data[k];
            next[k as keyof FieldErrors] = Array.isArray(v) ? String(v[0]) : String(v);
            fieldErrorMatched = true;
          }
        }
        if (fieldErrorMatched) {
          setErrors(next);
        } else if ("detail" in data) {
          setGeneralError(String(data.detail));
        } else if ("non_field_errors" in data) {
          const v = data.non_field_errors;
          setGeneralError(Array.isArray(v) ? String(v[0]) : String(v));
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError("Failed to load pallet.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} fullWidth maxWidth="sm">
      <DialogTitle>Load pallet</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {generalError && <Alert severity="error">{generalError}</Alert>}
          <TextField
            label="Pallet number"
            value={palletNumber}
            onChange={(e) => setPalletNumber(e.target.value)}
            error={!!errors.pallet_number}
            helperText={errors.pallet_number}
            required
            fullWidth
            autoFocus
            inputProps={{ "data-testid": "load-pallet-number" }}
          />
          <TextField
            label="Barcode"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            error={!!errors.barcode}
            helperText={errors.barcode}
            required
            fullWidth
            inputProps={{ "data-testid": "load-barcode" }}
          />
          <TextField
            label="Item / product name"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            error={!!errors.item_name}
            helperText={errors.item_name}
            required
            fullWidth
            inputProps={{ "data-testid": "load-item-name" }}
          />
          <TextField
            label="Quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            error={!!errors.quantity}
            helperText={errors.quantity}
            required
            fullWidth
            inputProps={{ min: 1, step: 1, "data-testid": "load-quantity" }}
          />
          <TextField
            select
            label="Destination storage location"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            error={!!errors.destination}
            helperText={
              errors.destination
                ? errors.destination
                : availableLocations.length === 0
                  ? "No free storage locations — unload first"
                  : "A1 is excluded (transfer point)"
            }
            required
            fullWidth
            inputProps={{ "data-testid": "load-destination" }}
          >
            {availableLocations.map((code) => (
              <MenuItem key={code} value={code}>
                {code}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={busy}>
          Cancel
        </Button>
        <Button
          onClick={submit}
          variant="contained"
          disabled={busy}
          data-testid="load-submit"
        >
          {busy ? "Loading…" : "Load"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
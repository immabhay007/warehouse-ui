import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Snackbar,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AddBoxIcon from "@mui/icons-material/AddBox";
import OutboxIcon from "@mui/icons-material/Outbox";
import { api, ApiError } from "./api";
import { useAuth } from "./auth";
import { LocationDto, Pallet, WarehouseResponse } from "./types";
import LoadDialog from "./LoadDialog";
import UnloadConfirm from "./UnloadConfirm";

const POLL_MS = 3000;
const COLS = ["A", "B", "C", "D", "E"];
const ROWS = [1, 2, 3, 4, 5];

export default function WarehouseMapPage() {
  const { user } = useAuth();
  const canOperate = user?.role === "technician" || user?.role === "admin";

  const [locations, setLocations] = useState<LocationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Pallet | null>(null);
  const [loadOpen, setLoadOpen] = useState(false);
  const [unloadTarget, setUnloadTarget] = useState<Pallet | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const load = useCallback(async () => {
    try {
      const data = await api<WarehouseResponse>("/api/warehouse/");
      setLocations(data.locations);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load warehouse.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  const byCode = useMemo(() => {
    const m = new Map<string, LocationDto>();
    locations.forEach((l) => m.set(l.code, l));
    return m;
  }, [locations]);

  const occupiedCount = locations.filter((l) => !l.is_transfer && l.pallet).length;
  const storageCount = locations.filter((l) => !l.is_transfer).length;

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 200 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        alignItems={{ xs: "stretch", sm: "center" }}
        sx={{ mb: 2 }}
      >
        <Typography variant="h5" component="h1">
          Warehouse map
        </Typography>
        <Chip
          size="small"
          color="success"
          icon={<CheckCircleIcon />}
          label={`Free: ${storageCount - occupiedCount}`}
          data-testid="legend-free"
        />
        <Chip
          size="small"
          color="error"
          icon={<CancelIcon />}
          label={`Occupied: ${occupiedCount}`}
          data-testid="legend-occupied"
        />
        <Chip
          size="small"
          color="primary"
          variant="outlined"
          icon={<LocalShippingIcon />}
          label="Transfer point A1"
          data-testid="legend-transfer"
        />
        {canOperate && (
          <Button
            variant="contained"
            startIcon={<AddBoxIcon />}
            onClick={() => setLoadOpen(true)}
            sx={{ ml: { sm: "auto" } }}
            data-testid="open-load"
          >
            Load pallet
          </Button>
        )}
        <Typography variant="caption" color="text.secondary">
          Auto-refresh every {POLL_MS / 1000}s
        </Typography>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Card>
        <CardContent>
          <Grid container spacing={1.5} columns={COLS.length + 1} sx={{ mb: 1 }}>
            <Grid item xs={1} />
            {COLS.map((c) => (
              <Grid item xs={1} key={c}>
                <Typography align="center" variant="caption" color="text.secondary">
                  {c}
                </Typography>
              </Grid>
            ))}
          </Grid>

          {ROWS.map((r) => (
            <Grid container spacing={1.5} columns={COLS.length + 1} key={r} sx={{ mb: 1.5 }}>
              <Grid
                item
                xs={1}
                sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end" }}
              >
                <Typography variant="caption" color="text.secondary">
                  {r}
                </Typography>
              </Grid>
              {COLS.map((c) => {
                const code = `${c}${r}`;
                const loc = byCode.get(code);
                const occupied = !!loc?.pallet;
                const isTransfer = !!loc?.is_transfer;

                const bg = isTransfer
                  ? "primary.light"
                  : occupied
                    ? "error.light"
                    : "success.light";
                const fg = isTransfer
                  ? "primary.contrastText"
                  : occupied
                    ? "error.contrastText"
                    : "success.contrastText";

                return (
                  <Grid item xs={1} key={code}>
                    <Box
                      role="button"
                      tabIndex={0}
                      data-testid={`cell-${code}`}
                      data-occupied={occupied ? "true" : "false"}
                      data-transfer={isTransfer ? "true" : "false"}
                      aria-label={`Location ${code}, ${
                        isTransfer ? "transfer point" : occupied ? "occupied" : "free"
                      }`}
                      onClick={() => loc?.pallet && setSelected(loc.pallet)}
                      onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && loc?.pallet) {
                          e.preventDefault();
                          setSelected(loc.pallet);
                        }
                      }}
                      sx={{
                        aspectRatio: "1 / 1",
                        bgcolor: bg,
                        color: fg,
                        borderRadius: 2,
                        p: 0.5,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: loc?.pallet ? "pointer" : "default",
                        outline: isTransfer ? "3px dashed" : "none",
                        outlineColor: "primary.main",
                        outlineOffset: "-4px",
                        transition: "transform .08s",
                        "&:hover": loc?.pallet ? { transform: "scale(1.03)" } : {},
                      }}
                    >
                      <Typography fontWeight={700} fontSize={isMobile ? 12 : 14}>
                        {code}
                      </Typography>
                      <Typography
                        fontSize={isMobile ? 9 : 11}
                        sx={{ textAlign: "center", lineHeight: 1.1 }}
                      >
                        {isTransfer ? "TRANSFER" : occupied ? "OCCUPIED" : "FREE"}
                      </Typography>
                      {loc?.pallet && (
                        <Typography fontSize={isMobile ? 9 : 10} noWrap sx={{ maxWidth: "100%" }}>
                          {loc.pallet.pallet_number}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
          ))}
        </CardContent>
      </Card>

      {/* Pallet details dialog */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="xs">
        <DialogTitle>Pallet details</DialogTitle>
        <DialogContent dividers>
          {selected && (
            <Stack spacing={1}>
              <Row label="Pallet number" value={selected.pallet_number} />
              <Row label="Barcode" value={selected.barcode} />
              <Row label="Item" value={selected.item_name} />
              <Row label="Quantity" value={String(selected.quantity)} />
              <Row label="Location" value={selected.location_code} />
              <Divider />
              <Typography variant="caption" color="text.secondary">
                Loaded {new Date(selected.created_at).toLocaleString()}
              </Typography>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Close</Button>
          {canOperate && selected && (
            <Button
              variant="contained"
              color="warning"
              startIcon={<OutboxIcon />}
              onClick={() => setUnloadTarget(selected)}
              data-testid="open-unload"
            >
              Unload pallet
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Load dialog */}
      <LoadDialog
        open={loadOpen}
        onClose={() => setLoadOpen(false)}
        onLoaded={(pnum) => {
          setToast(`Pallet ${pnum} loaded.`);
          load();
        }}
        locations={locations}
      />

      {/* Unload confirm */}
      <UnloadConfirm
        open={!!unloadTarget}
        locationCode={unloadTarget?.location_code ?? ""}
        palletNumber={unloadTarget?.pallet_number ?? ""}
        onClose={() => setUnloadTarget(null)}
        onUnloaded={() => {
          setToast(`Pallet ${unloadTarget?.pallet_number} unloaded.`);
          setSelected(null);
          setUnloadTarget(null);
          load();
        }}
      />

      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="success" onClose={() => setToast(null)} variant="filled">
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={600}
        sx={{ wordBreak: "break-all", textAlign: "right" }}
      >
        {value}
      </Typography>
    </Stack>
  );
}
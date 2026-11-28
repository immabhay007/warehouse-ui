import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";
import BatteryFullIcon from "@mui/icons-material/BatteryFull";
import Battery5BarIcon from "@mui/icons-material/Battery5Bar";
import Battery2BarIcon from "@mui/icons-material/Battery2Bar";
import BatteryAlertIcon from "@mui/icons-material/BatteryAlert";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import { api, ApiError } from "./api";
import { ShuttleDto } from "./types";

const POLL_MS = 5000;

export default function ShuttlePage() {
  const [shuttle, setShuttle] = useState<ShuttleDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await api<ShuttleDto>("/api/shuttle/");
      setShuttle(data);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load shuttle.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 200 }}>
        <CircularProgress />
      </Box>
    );
  }

    const batteryColor: "inherit" | "success" | "warning" | "error" = !shuttle
    ? "inherit"
    : shuttle.battery_pct >= 60
      ? "success"
      : shuttle.battery_pct >= 20
        ? "warning"
        : "error";

  const BatteryIcon =
    !shuttle || shuttle.battery_pct >= 80
      ? BatteryFullIcon
      : shuttle.battery_pct >= 40
        ? Battery5BarIcon
        : shuttle.battery_pct >= 15
          ? Battery2BarIcon
          : BatteryAlertIcon;

  return (
    <Box>
      <Typography variant="h5" component="h1" sx={{ mb: 2 }}>
        Shuttle status
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {shuttle && (
        <Card sx={{ maxWidth: 480 }}>
          <CardContent>
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <LocalShippingIcon fontSize="large" color="primary" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Identifier
                  </Typography>
                  <Typography variant="h6" data-testid="shuttle-identifier">
                    {shuttle.identifier}
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Status
                  </Typography>
                  <Box>
                    <Chip
                      label={shuttle.status}
                      color={shuttle.status === "idle" ? "default" : "primary"}
                      size="small"
                      data-testid="shuttle-status"
                    />
                  </Box>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Battery
                  </Typography>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BatteryIcon color={batteryColor} />
                    <Typography variant="body1" fontWeight={600} data-testid="shuttle-battery">
                      {shuttle.battery_pct}%
                    </Typography>
                  </Stack>
                </Box>
              </Stack>

              <Typography variant="caption" color="text.secondary">
                Auto-refresh every {POLL_MS / 1000}s.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { api, ApiError } from "./api";
import { DashboardResponse } from "./types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const d = await api<DashboardResponse>("/api/dashboard/");
      setData(d);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 200 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!data) {
    return <Alert severity="error">{error ?? "Dashboard unavailable."}</Alert>;
  }

  const chartDataset = data.history.map((h) => ({
    date: h.date.slice(5), // MM-DD
    occupied: h.occupied,
    free: h.free,
  }));

  return (
    <Box>
      <Typography variant="h5" component="h1" sx={{ mb: 2 }}>
        Auditor dashboard
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Occupied storage locations
              </Typography>
              <Typography variant="h4" color="error.main" data-testid="kpi-occupied">
                {data.current.occupied}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Free storage locations
              </Typography>
              <Typography variant="h4" color="success.main" data-testid="kpi-free">
                {data.current.free}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="caption" color="text.secondary">
                Total storage locations
              </Typography>
              <Typography variant="h4" data-testid="kpi-total">
                {data.current.storage_total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Occupancy — past 7 days
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
            Storage locations only (A1 excluded). Past days are reproducible sample history; today's
            bar is recomputed live from the current warehouse state.
          </Typography>
                    <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Box sx={{ width: 12, height: 12, bgcolor: "#d32f2f", borderRadius: 0.5 }} />
              <Typography variant="body2">Occupied</Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Box sx={{ width: 12, height: 12, bgcolor: "#2e7d32", borderRadius: 0.5 }} />
              <Typography variant="body2">Free</Typography>
            </Stack>
          </Stack>
          <Box sx={{ width: "100%", overflowX: "auto" }} data-testid="dashboard-chart">
            <BarChart
              height={320}
              dataset={chartDataset}
              xAxis={[{ scaleType: "band", dataKey: "date" }]}
              series={[
                { dataKey: "occupied", label: "Occupied", color: "#d32f2f", stack: "total" },
                { dataKey: "free", label: "Free", color: "#2e7d32", stack: "total" },
              ]}
              margin={{ left: 40, right: 16, top: 16, bottom: 40 }}
              slotProps={{ legend: { hidden: true } }}
            />
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Current pallets ({data.pallets.length})
          </Typography>
          <Divider sx={{ mb: 1 }} />
          {data.pallets.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No pallets in the warehouse.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Location</TableCell>
                    <TableCell>Pallet</TableCell>
                    <TableCell>Barcode</TableCell>
                    <TableCell>Item</TableCell>
                    <TableCell align="right">Qty</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.pallets.map((p) => (
                    <TableRow key={p.id} data-testid={`dash-pallet-${p.pallet_number}`}>
                      <TableCell>{p.location_code}</TableCell>
                      <TableCell>{p.pallet_number}</TableCell>
                      <TableCell>{p.barcode}</TableCell>
                      <TableCell>{p.item_name}</TableCell>
                      <TableCell align="right">{p.quantity}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 1 }}>
            Recent operations
          </Typography>
          <Divider sx={{ mb: 1 }} />
          {data.recent_operations.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No operations yet.
            </Typography>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>When</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Pallet</TableCell>
                    <TableCell>Location</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.recent_operations.map((op, i) => (
                    <TableRow key={i}>
                      <TableCell>{new Date(op.created_at).toLocaleString()}</TableCell>
                      <TableCell sx={{ textTransform: "capitalize" }}>{op.type}</TableCell>
                      <TableCell>{op.pallet_number}</TableCell>
                      <TableCell>{op.location_code}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
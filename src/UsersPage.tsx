import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { api, ApiError, AuthUser, Role } from "./api";
import { useAuth } from "./auth";

type Mode = { kind: "create" } | { kind: "edit"; user: AuthUser };

const ROLES: Role[] = ["admin", "auditor", "technician"];

export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<AuthUser[]>("/api/users/");
      setUsers(data);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleActive(u: AuthUser) {
    if (!u.is_active) return; // "reactivate" not in scope; only deactivate
    if (!confirm(`Deactivate ${u.username}? They will no longer be able to log in.`)) return;
    try {
      await api(`/api/users/${u.id}/`, { method: "DELETE" });
      load();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Failed to deactivate.");
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: "grid", placeItems: "center", minHeight: 200 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>
          Users
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setMode({ kind: "create" })}
          data-testid="open-create-user"
        >
          Create user
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Username</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id} data-testid={`user-row-${u.username}`}>
                <TableCell>
                  {u.username}
                  {u.id === me?.id && (
                    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                      (you)
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ textTransform: "capitalize" }}>{u.role}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    icon={u.is_active ? <CheckCircleIcon /> : <BlockIcon />}
                    label={u.is_active ? "Active" : "Inactive"}
                    color={u.is_active ? "success" : "default"}
                  />
                </TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => setMode({ kind: "edit", user: u })}
                  >
                    Edit
                  </Button>
                  {u.is_active && u.id !== me?.id && (
                    <Button
                      size="small"
                      color="error"
                      startIcon={<BlockIcon />}
                      onClick={() => toggleActive(u)}
                    >
                      Deactivate
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {mode && (
        <UserFormDialog
          mode={mode}
          onClose={() => setMode(null)}
          onSaved={() => {
            setMode(null);
            load();
          }}
        />
      )}
    </Box>
  );
}

function UserFormDialog({
  mode,
  onClose,
  onSaved,
}: {
  mode: Mode;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = mode.kind === "edit";
  const [username, setUsername] = useState(isEdit ? mode.user.username : "");
  const [role, setRole] = useState<Role>(isEdit ? mode.user.role : "technician");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      if (isEdit) {
        const payload: Record<string, unknown> = { role };
        if (password) payload.password = password;
        await api(`/api/users/${mode.user.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await api("/api/users/", {
          method: "POST",
          body: JSON.stringify({ username: username.trim(), role, password }),
        });
      }
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.data && typeof err.data === "object") {
        const data = err.data as Record<string, unknown>;
        const first = Object.entries(data)[0];
        if (first) {
          const [, v] = first;
          setError(Array.isArray(v) ? String(v[0]) : String(v));
        } else {
          setError(err.message);
        }
      } else {
        setError("Save failed.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>{isEdit ? `Edit ${mode.kind === "edit" ? mode.user.username : ""}` : "Create user"}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isEdit}
            required
            fullWidth
            inputProps={{ "data-testid": "user-username" }}
          />
          <TextField
            select
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            fullWidth
            inputProps={{ "data-testid": "user-role" }}
          >
            {ROLES.map((r) => (
              <MenuItem key={r} value={r} sx={{ textTransform: "capitalize" }}>
                {r}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label={isEdit ? "New password (leave blank to keep)" : "Password"}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={!isEdit}
            helperText="8+ characters, no whitespace"
            fullWidth
            inputProps={{ "data-testid": "user-password" }}
          />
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
          data-testid="user-submit"
        >
          {busy ? "Saving…" : "Save"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
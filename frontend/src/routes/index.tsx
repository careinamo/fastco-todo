import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Search, Trash2, Loader2, CheckCircle2, Circle, LogOut, ChevronLeft, ChevronRight, Moon, Sun } from "lucide-react";

import {
  createTodo,
  deleteTodo,
  listTodos,
  updateTodo,
  type ListParams,
  type Pagination,
  type Todo,
} from "@/lib/todos-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";

export const Route = createFileRoute("/")({
  component: Index,
});

type StatusFilter = "all" | "pending" | "completed";
type OrderBy = "createdAt_desc" | "createdAt_asc";
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

function Index() {
  const { user, ready, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [orderBy, setOrderBy] = useState<OrderBy>("createdAt_desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [deleting, setDeleting] = useState<Todo | null>(null);

  const params: ListParams = useMemo(
    () => ({
      status: status === "all" ? undefined : status,
      search: search.trim() || undefined,
      orderBy,
      page,
      limit,
    }),
    [status, search, orderBy, page, limit],
  );

  // Reset to first page whenever filters change
  const filterKey = `${status}|${search.trim()}|${orderBy}|${limit}`;
  useMemo(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  const query = useQuery({
    queryKey: ["todos", params],
    queryFn: () => listTodos(params),
    enabled: !!user,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["todos"] });

  const toggle = useMutation({
    mutationFn: (t: Todo) => updateTodo(t.id, { completed: !t.completed }),
    onSuccess: () => invalidate(),
    onError: (e: Error) => toast.error(e.message),
  });

  // Loading state consistente para SSR - servidor y cliente renderizan lo mismo
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="mt-4 text-sm text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Tareas</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Crea, busca, filtra y gestiona tus TODOs.
            </p>
            {user && (
              <p className="mt-1 text-xs text-muted-foreground">
                Sesión: <span className="font-medium">{user.email}</span>
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Nueva tarea
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                logout();
                toast.success("Sesión cerrada");
              }}
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título…"
              className="pl-9"
            />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
            <SelectTrigger className="sm:w-40">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="pending">Pendientes</SelectItem>
              <SelectItem value="completed">Completadas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={orderBy} onValueChange={(v) => setOrderBy(v as OrderBy)}>
            <SelectTrigger className="sm:w-48">
              <SelectValue placeholder="Ordenar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt_desc">Más recientes</SelectItem>
              <SelectItem value="createdAt_asc">Más antiguas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {query.isLoading ? (
          <div className="flex items-center justify-center py-16 text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Cargando…
          </div>
        ) : query.isError ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-sm text-destructive">
                {(query.error as Error).message}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => query.refetch()}
              >
                Reintentar
              </Button>
            </CardContent>
          </Card>
        ) : (query.data?.items ?? []).length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-sm text-muted-foreground">
              No hay tareas. Crea la primera con “Nueva tarea”.
            </CardContent>
          </Card>
        ) : (
          <>
          <ul className="space-y-2">
            {query.data!.items.map((t) => (
              <li key={t.id}>
                <Card>
                  <CardContent className="flex items-start gap-3 py-4">
                    <Checkbox
                      checked={t.completed}
                      onCheckedChange={() => toggle.mutate(t)}
                      className="mt-1"
                      aria-label="Marcar como completada"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`font-medium ${
                            t.completed
                              ? "text-muted-foreground line-through"
                              : "text-foreground"
                          }`}
                        >
                          {t.title}
                        </p>
                        <Badge variant={t.completed ? "secondary" : "outline"}>
                          {t.completed ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Completada
                            </>
                          ) : (
                            <>
                              <Circle className="h-3 w-3" /> Pendiente
                            </>
                          )}
                        </Badge>
                      </div>
                      {t.description ? (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {t.description}
                        </p>
                      ) : null}
                      <p className="mt-2 text-xs text-muted-foreground">
                        Creada {new Date(t.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditing(t)}
                        aria-label="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleting(t)}
                        aria-label="Eliminar"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          <PaginationBar
            pagination={query.data!.pagination}
            limit={limit}
            onLimitChange={setLimit}
            onPageChange={setPage}
          />
          </>
        )}
      </div>

      <TodoFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSaved={invalidate}
      />
      <TodoFormDialog
        open={!!editing}
        onOpenChange={(o) => !o && setEditing(null)}
        mode="edit"
        todo={editing ?? undefined}
        onSaved={invalidate}
      />
      <DeleteDialog
        todo={deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        onDone={invalidate}
      />
    </div>
  );
}

function PaginationBar({
  pagination,
  limit,
  onLimitChange,
  onPageChange,
}: {
  pagination: Pagination | null;
  limit: number;
  onLimitChange: (n: number) => void;
  onPageChange: (n: number) => void;
}) {
  if (!pagination) return null;
  const { page, totalPages, total, hasNext, hasPrev } = pagination;
  // Ocultar la barra si todo cabe en una sola página
  if (totalPages <= 1) return null;
  const from = (page - 1) * pagination.limit + 1;
  const to = Math.min(page * pagination.limit, total);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Mostrando <span className="font-medium text-foreground">{from}-{to}</span> de{" "}
        <span className="font-medium text-foreground">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <Select
          value={String(limit)}
          onValueChange={(v) => onLimitChange(Number(v))}
        >
          <SelectTrigger className="h-9 w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((n) => (
              <SelectItem key={n} value={String(n)}>
                {n} / pág
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(page - 1)}
          disabled={!hasPrev}
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="min-w-16 text-center text-sm text-muted-foreground">
          Pág. {page} / {totalPages}
        </span>
        <Button
          variant="outline"
          size="icon"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasNext}
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function TodoFormDialog({
  open,
  onOpenChange,
  mode,
  todo,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  mode: "create" | "edit";
  todo?: Todo;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [completed, setCompleted] = useState(false);

  // Reset fields whenever the dialog opens
  useMemo(() => {
    if (open) {
      setTitle(todo?.title ?? "");
      setDescription(todo?.description ?? "");
      setCompleted(todo?.completed ?? false);
    }
  }, [open, todo]);

  const save = useMutation({
    mutationFn: async () => {
      const trimmed = title.trim();
      if (!trimmed) throw new Error("El título es obligatorio");
      if (mode === "create") {
        return createTodo({
          title: trimmed,
          description: description.trim() || undefined,
        });
      }
      return updateTodo(todo!.id, {
        title: trimmed,
        description: description.trim() || undefined,
        completed,
      });
    },
    onSuccess: () => {
      toast.success(mode === "create" ? "Tarea creada" : "Tarea actualizada");
      onSaved();
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Nueva tarea" : "Editar tarea"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Añade una nueva tarea a tu lista."
              : "Actualiza los detalles de la tarea."}
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="title">Título</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Comprar leche"
              maxLength={200}
              autoFocus
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
              maxLength={1000}
              rows={3}
            />
          </div>
          {mode === "edit" && (
            <div className="flex items-center gap-2">
              <Checkbox
                id="completed"
                checked={completed}
                onCheckedChange={(v) => setCompleted(v === true)}
              />
              <Label htmlFor="completed" className="cursor-pointer">
                Marcada como completada
              </Label>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "create" ? "Crear" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({
  todo,
  onOpenChange,
  onDone,
}: {
  todo: Todo | null;
  onOpenChange: (o: boolean) => void;
  onDone: () => void;
}) {
  const del = useMutation({
    mutationFn: (id: string) => deleteTodo(id),
    onSuccess: () => {
      toast.success("Tarea eliminada");
      onDone();
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AlertDialog open={!!todo} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar tarea</AlertDialogTitle>
          <AlertDialogDescription>
            Se eliminará permanentemente “{todo?.title}”. Esta acción no se
            puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              if (todo) del.mutate(todo.id);
            }}
          >
            {del.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

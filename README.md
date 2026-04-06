# Control de Gastos - GET de categorias y render en selects

Este proyecto obtiene las categorias desde backend con una peticion `GET` y usa ese resultado para poblar los selects de categoria en el formulario y en el filtro.

## Objetivo

- Consumir `GET /categories` desde frontend.
- Normalizar distintos formatos de respuesta del backend.
- Reutilizar la misma fuente de categorias en toda la UI.
- Mostrar nombres de categoria en los `<select>` y usar iconos en el detalle de gastos.

## Flujo implementado

1. Se define la URL base de API en `src/config/api.ts`.
2. Se hace la peticion `GET` en `src/services/categories.ts`.
3. Se normaliza la respuesta (`id`, `name`, `icon`) para evitar errores por formatos distintos.
4. Se encapsula estado de carga/error en `src/hooks/useCategories.ts`.
5. Los componentes consumen `useCategories()` y renderizan las opciones en los selects.

## Archivos clave

### 1) URL base de API

Archivo: `src/config/api.ts`

```ts
export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api'
```

Si defines `VITE_API_URL` en un archivo `.env`, se usa ese valor. Si no, cae en `http://localhost:8080/api`.

### 2) Servicio para categorias (GET)

Archivo: `src/services/categories.ts`

Responsabilidades:

- Ejecutar `fetch(`${API_BASE_URL}/categories`)`.
- Validar `response.ok`.
- Extraer la lista desde diferentes formatos:
  - `[]`
  - `{ data: [] }`
  - `{ categories: [] }`
  - `{ results: [] }`
- Normalizar cada item a:

```ts
type Categories = {
  id: string
  name: string
  icon: string
}
```

Notas de normalizacion:

- `id` puede venir `string` o `number` y se convierte a `string`.
- `name` se toma desde `name` o `nombre`.
- `icon` se toma desde `icon` o `icono`.
- Si no viene icono, se usa `❓`.

### 3) Hook reutilizable

Archivo: `src/hooks/useCategories.ts`

Expone:

- `categories`: lista normalizada.
- `isLoading`: estado de carga.
- `error`: mensaje si falla la peticion.

Esto evita duplicar la logica de `fetch` en cada componente.

### 4) Select de categoria en formulario

Archivo: `src/components/ExpenseForm.tsx`

Uso:

- Consume `useCategories()`.
- Pinta opciones con:

```tsx
{categories.map((category) => (
  <option key={category.id} value={category.id}>
    {category.name}
  </option>
))}
```

### 5) Select de filtro por categoria

Archivo: `src/components/FilterByCategory.tsx`

Uso:

- Consume `useCategories()`.
- Mismo render de opciones con `{category.name}`.

## Importante sobre iconos vs nombre

En los selects se muestra `category.name`, no `category.icon`.

Si en el select ves iconos, el backend probablemente esta enviando los campos invertidos (`name` con emoji y `icon` con texto). En ese caso:

- corrige el backend, o
- ajusta `normalizeCategory` en `src/services/categories.ts` para intercambiar esos valores.

## Como ejecutar

```bash
npm install
npm run dev
```

Build de produccion:

```bash
npm run build
```

## Verificacion rapida en navegador

1. Abre DevTools.
2. Ve a la pestaña `Network`.
3. Filtra por `categories`.
4. Revisa el `Response` de `GET /categories`.
5. Confirma que cada item tenga `id`, `name`, `icon` (o alias soportados).


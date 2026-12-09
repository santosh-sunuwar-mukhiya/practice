# Ilam Tea Leaf Collection Ledger

A desktop-first React + TypeScript + Vite prototype of a small tea collection-centre ledger for Ilam, Nepal. It is intentionally organised like a Java Swing MVC application so the domain logic and hand-written DSA can be studied separately from the views.

> **Prototype note:** This project is client-only. Records are stored as JSON in the browser's `localStorage`; the demo PIN/password flow is not production authentication. Do not use it as a real financial system or as a secure multi-user database.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local URL Vite prints. For a production bundle:

```bash
npm run build
npm run preview
```

The page is desktop-first and uses a minimum viewport width of 1280px.

## Demo access

**Administrator**

- Username: `admin`
- Password: `admin123`

**Farmers**

| Farmer ID | Demo PIN | Village |
|---|---:|---|
| F001 | 1234 | Kanyam |
| F002 | 2468 | Fikkal |
| F003 | 1357 | Shree Antu |
| F004 | 4321 | Pashupatinagar |
| F005 | 5678 | Mai Pokhari |
| F006 | 8080 | Ilam Bazaar |

New farmer IDs are generated in sequence. A new farmer can sign in immediately after registration using their ID and chosen PIN.

## Project structure and Java package mapping

```text
src/
  model/
    Farmer.ts                 # Farmer.java
    Grade.ts                  # Grade.java
    CollectionRecord.ts       # CollectionRecord.java
    User.ts                   # User.java
  dsa/
    structures/
      LinkedList.ts           # LinkedList<E>
      RecentQueue.ts          # RecentQueue<E> (capacity 5)
      UndoStack.ts            # UndoStack<E>
    algorithms/
      MergeSort.ts            # stable MergeSort<T>
      BubbleSort.ts           # stable BubbleSort<T>
      BinarySearch.ts         # lowerBound + exact search
      LinearSearch.ts         # predicate-based linear search
  controller/
    Application.ts            # application composition root
    AuthController.ts
    LedgerController.ts       # master record array + persistence boundary
    FarmerController.ts
    GradeController.ts
    PaymentController.ts
    DashboardController.ts
  repository/
    FileStore.ts              # localStorage JSON read/write + StoreError
  validation/
    Validator.ts              # central validation rules
  view/
    pages/
      App.tsx                 # screen composition / navigation
    components/               # reusable view-only components
  main.tsx
  styles.css
```

The closest Java Swing translation is:

| Web prototype | Java Swing equivalent |
|---|---|
| `model/` classes | Plain Java model / POJO classes |
| `dsa/structures/` | Your own generic data structure classes |
| `dsa/algorithms/` | Algorithm classes with metrics fields/getters |
| `repository/FileStore` | CSV reader/writer or DAO/repository |
| `validation/Validator` | Central Java validation utility |
| `controller/` | MVC controllers / application services |
| `view/pages` and `view/components` | `JFrame`, `JPanel`, dialogs, table models |
| `Application.ts` | Application/bootstrap class that wires dependencies |

The React views receive controller results and do not read/write `localStorage` themselves.

## DSA learning notes

- The master collection register is an array of `CollectionRecord` objects (ArrayList-style).
- `LinkedList<T>` is a singly linked list with `addLast`, `removeFirst`, `size`, and an iterator.
- `RecentQueue<T>` is a FIFO queue capped at five entries. Enqueueing to a full queue removes the oldest node first.
- `UndoStack<T>` is a LIFO stack containing pre-edit/pre-delete record snapshots and their original array positions.
- Exact collection search copies the selected records, runs the hand-written `MergeSort`, then uses binary-search lower-bound logic. Date matches are collected by scanning right from the first matching index.
- Partial collection search uses the hand-written `LinearSearch` and case-insensitive substring checks for the selected fields.
- Both sorting implementations are stable. `MergeSort` reports comparisons and moves; `BubbleSort` reports comparisons, swaps, and moves.
- The DSA Inspector displays the algorithm, `n`, comparisons, swaps/moves, and `performance.now()` elapsed time. Benchmark input is generated in memory and never persisted.
- Dashboard aggregation uses fixed-length seven-day and twelve-month numeric arrays. Pending balances are accumulated in a `Map<string, number>`.

No native array `sort`, `find`, `filter`, `indexOf`, or `includes` is used on collection record lists in the controllers or algorithm classes. The `includes` calls in the partial-search predicate are string substring checks, not record-list operations.

## Persistence and seed data

- Storage key: `ilam-tea-leaf-collection-ledger:v1`
- A single JSON snapshot stores farmers, grades, and collection records.
- On first start, the application seeds six farmers, three grades, and forty records spread across the preceding eight weeks.
- The saved record keeps `ratePerKg` and `amount` as collection-time snapshots. Editing a grade rate never rewrites old records.
- Recent queue contents are rebuilt from the latest five stored records at startup.
- A corrupt or unreadable snapshot triggers a visible warning and falls back to fresh seed data.
- Store reads and writes are guarded. A write failure reports: `Couldn't save — your last change was not stored`.

To reset the demo data, clear the browser's localStorage entry named `ilam-tea-leaf-collection-ledger:v1` and refresh.

## Validation rules

- Weight: numeric, greater than zero, at most 200 kg.
- Rate: numeric and greater than zero.
- Collection date: real `YYYY-MM-DD` date, no later than today and no earlier than two years before today.
- Farmer: must exist and be active; grade must exist.
- Name: 3–50 letters/spaces; phone: ten digits starting with 97 or 98; PIN: four digits.
- Note: optional, maximum 120 characters.
- Grade code and grade name are checked for case-insensitive uniqueness.

## Prototype scope

Implemented screens: public home, role-based demo login, admin dashboard, collections register, farmer directory, grades and rates, payments, and read-only farmer portal. Data mutations persist locally and survive a browser refresh. The interface is deliberately flat, with solid colours, simple borders, compact radius, and no charting dependency.

## MODIFIED Requirements

### Requirement: Placeholder cover

An entry without `imageUrl` SHALL show a square placeholder on a background colour chosen from a
fixed palette by the entry's name. The same name SHALL always get the same colour.
- A small thumbnail (list rows and "Weiterhören" entries) SHALL show the entry's initials (up to
  two letters) in readable text.
- The large cover in the book detail SHALL show the entry's name and first author in readable
  text.

#### Scenario: Book without cover in the list
- **WHEN** a book "Tschick" has no `imageUrl`
- **THEN** its list row's thumbnail shows "T" in readable text on a coloured background

#### Scenario: Book without cover
- **WHEN** the detail of a book without `imageUrl` is opened
- **THEN** its cover shows the book's name and author on the same colour as its list thumbnail

#### Scenario: Stable colour
- **WHEN** the popup is opened twice
- **THEN** a book without cover has the same colour both times


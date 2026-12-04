export class FolderNameExistsError extends Error {
  constructor() {
    super("A folder with this name already exists at this level.");
    this.name = "FolderNameExistsError";
  }
}

export class FolderNotFoundError extends Error {
  constructor() {
    super("Folder not found.");
    this.name = "FolderNotFoundError";
  }
}

export class FolderStorageUnavailableError extends Error {
  constructor() {
    super("Folder storage is unavailable.");
    this.name = "FolderStorageUnavailableError";
  }
}

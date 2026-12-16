export function canReadUser(actor, targetUserId) {
  return actor?.role === "admin" || actor?.id === targetUserId;
}

export function canUpdateUser(actor, targetUserId) {
  return actor?.role === "admin" || actor?.id === targetUserId;
}

export function canDeleteUser(actor, targetUserId) {
  return actor?.role === "admin" && actor?.id !== targetUserId;
}

export function canChangeRole(actor) {
  return actor?.role === "admin";
}
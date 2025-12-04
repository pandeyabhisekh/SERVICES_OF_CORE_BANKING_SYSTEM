export const ROLE_PERMISSIONS: Record<string, string[]> = {
  super_admin: ['*'],
  admin: ['users:create:head_department', 'users:delete:head_department', 'users:lock:head_department', 'branches:*', 'customers:*', 'accounts:*', 'transactions:read'],
  head_department: ['users:create:branch_manager', 'users:create:staff', 'users:delete:branch_manager', 'users:delete:staff', 'users:lock:branch_manager', 'users:lock:staff', 'approvals:*', 'transactions:approve'],
  branch_manager: ['accounts:create:branch', 'customers:create:branch', 'transactions:make:branch'],
  staff: ['accounts:create:branch', 'customers:create:branch', 'transactions:make:branch'],
};

export function hasPermission(role: string, perm: string) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes('*') || perms.includes(perm);
}

export function canCreateRole(actorRole: string, targetRole: string) {
  if (actorRole === 'super_admin' && targetRole === 'admin') return true;
  if (actorRole === 'admin' && targetRole === 'head_department') return true;
  if (actorRole === 'head_department' && (targetRole === 'branch_manager' || targetRole === 'staff')) return true;
  return false;
}


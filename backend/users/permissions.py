from rest_framework import permissions

class IsStaffUser(permissions.BasePermission):
    """
    Permission check for staff users
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_staff)

class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Allow owners to edit their own objects, or admins to edit any
    """
    def has_object_permission(self, request, view, obj):
        if request.user.is_staff:
            return True
        return obj == request.user or obj.user == request.user
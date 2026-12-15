
import { pageLinks } from "../utils/query.js";
import { forbidden } from "../utils/http-error.js";
import {
  canReadUser,
  canUpdateUser,
  canDeleteUser,
  canChangeRole,
} from "../auth/policies.js";

// Dependency Injection: the controller receives its service.
export class UsersController {
  constructor(usersService) {
    this.usersService = usersService;
  }

  // Only admins can list all users.
  list = async (req, res) => {
    if (req.user?.role !== "admin") {
      throw forbidden("Only admins can list users");
    }

    const { data, meta } = await this.usersService.list(req.query);
    res.json({ data, meta, links: pageLinks(req, meta) });
  };

  getById = async (req, res) => {
    if (!canReadUser(req.user, req.params.id)) {
      throw forbidden("You cannot access this user profile");
    }

    res.json({ data: await this.usersService.getById(req.params.id) });
  };

  create = async (req, res) => {
    const user = await this.usersService.create(req.body);
    res.status(201).location(`${req.baseUrl}/${user.id}`).json({ data: user });
  };

  update = async (req, res) => {
    if (!canUpdateUser(req.user, req.params.id)) {
      throw forbidden("You cannot update this user profile");
    }

    // Role changes must use the dedicated admin-only endpoint.
    const { role, ...changes } = req.body;

    res.json({
      data: await this.usersService.update(req.params.id, changes),
    });
  };

  remove = async (req, res) => {
    if (!canDeleteUser(req.user, req.params.id)) {
      throw forbidden("You cannot delete this user");
    }

    await this.usersService.remove(req.params.id);
    res.status(204).end();
  };

  changeRole = async (req, res) => {
    if (!canChangeRole(req.user)) {
      throw forbidden("Only admins can change user roles");
    }

    const user = await this.usersService.changeRole(
      req.params.id,
      req.body.role,
    );

    res.json({ data: user });
  };
}

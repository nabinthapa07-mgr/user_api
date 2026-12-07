import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { fetchUsers, fetchUser, createUser } from "../api/users.js";
// Fetch all users
export const useUsers = () =>
  useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

// Fetch a single user
export const useUser = (id) => {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["users", id],
    queryFn: () => {
      const cachedUser = queryClient
        .getQueryData(["users"])
        ?.find((user) => String(user.id) === String(id));

      return cachedUser ?? fetchUser(id);
    },
    initialData: () =>
      queryClient
        .getQueryData(["users"])
        ?.find((user) => String(user.id) === String(id)),
    enabled: !!id,
  });
};
export const useCreateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: (createdUser, variables) => {
      const newUser = {
        ...createdUser,
        username:
          createdUser.username ||
          variables.name.toLowerCase().replace(/\s+/g, ""),
      };

      queryClient.setQueryData(["users"], (oldUsers = []) => [
        ...oldUsers,
        newUser,
      ]);
    },
  });
};

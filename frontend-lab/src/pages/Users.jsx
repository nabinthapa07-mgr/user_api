import { useEffect, useState } from "react";
import UserCard from "../components/UserCard.jsx";
import { useLocalStorage } from "../hooks/useLocalStorage.js";
import { useUsers, useCreateUser } from "../hooks/useUsers.js";

export default function Users() {
  const [search, setSearch] = useLocalStorage("userSearch", "");
  const [width, setWidth] = useState(window.innerWidth);

  const {
    data: users,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
  } = useUsers();
  const createUser = useCreateUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();

    createUser.mutate(
      { name, email },
      {
        onSuccess: () => {
          setName("");
          setEmail("");
        },
      },
    );
  };
  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  if (isPending) {
    return <p role="status">Loading users...</p>;
  }

  if (isError) {
    return (
      <section className="page">
        <p role="alert">Failed: {error.message}</p>
        <button onClick={() => refetch()}>Retry</button>
      </section>
    );
  }

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <section className="page">
      <h1>Users List</h1>
      <form onSubmit={handleSubmit}>
        <h2>Add New User</h2>

        <input
          type="text"
          placeholder="Enter name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" disabled={createUser.isPending}>
          {createUser.isPending ? "Adding..." : "Add User"}
        </button>
        {createUser.isError && (
          <p role="alert" className="text-red-500">
            Failed to add user: {createUser.error.message}
          </p>
        )}
      </form>

      <p>Viewport width: {width}px</p>

      {isFetching && <small>Refreshing...</small>}

      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="user-grid">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((user) => <UserCard key={user.id} user={user} />)
        ) : (
          <p>No users found.</p>
        )}
      </div>
    </section>
  );
}

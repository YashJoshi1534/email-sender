import type { FailedUser } from "../types/campaign";

const FailedTable = ({ users }: { users: FailedUser[] }) => {
  if (!users.length) return null;

  return (
    <div className="bg-white mt-6 p-4 rounded shadow">
      <h3 className="font-semibold text-red-600 mb-3">
        Failed Emails
      </h3>

      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2">Email</th>
            <th className="text-left p-2">Reason</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u, i) => (
            <tr key={i} className="border-b">
              <td className="p-2">{u.email}</td>
              <td className="p-2 text-red-500">{u.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FailedTable;

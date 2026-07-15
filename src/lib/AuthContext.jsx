import React, { createContext, useContext, useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { getSession, setSession, clearSession } from "@/lib/session";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) {
      setUser(session);
    }
    setLoading(false);
  }, []);

  const loginEmployee = async (username, password) => {
    const employees = await base44.entities.Employee.filter({ username: username });
    if (employees.length === 0) {
      throw new Error("Employee not found");
    }
    const emp = employees[0];
    if (password !== "carverse123") {
      throw new Error("Invalid password");
    }
    let streak = emp.streak || 0;
    const today = new Date().toISOString().split('T')[0];
    const lastLogin = emp.last_login_date;

    if (lastLogin !== today) {
      if (lastLogin) {
        const lastDate = new Date(lastLogin);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (lastDate.toISOString().split('T')[0] === yesterday.toISOString().split('T')[0]) {
          streak += 1;
        } else {
          streak = 1;
        }
      } else {
        streak = 1;
      }
      try {
        await base44.entities.Employee.update({
          emp_id: emp.emp_id,
          streak: streak,
          last_login_date: today
        });
      } catch (e) {
        console.error('Failed to update streak:', e);
      }
    }

    const sessionData = {
      ...emp,
      streak,
      last_login_date: today,
      employee_id: emp.emp_id,
      full_name: emp.name,
      role: "employee",
    };
    setSession(sessionData);
    setUser(sessionData);
    return sessionData;
  };

  const loginBranch = async (branchCode, password) => {
    const branches = await base44.entities.Branch.filter({ branch_code: branchCode });
    if (branches.length === 0) {
      throw new Error("Branch not found");
    }
    const branch = branches[0];
    if (password !== "carverse123") {
      throw new Error("Invalid password");
    }
    const sessionData = {
      ...branch,
      role: "branch",
    };
    setSession(sessionData);
    setUser(sessionData);
    return sessionData;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, loginEmployee, loginBranch, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;

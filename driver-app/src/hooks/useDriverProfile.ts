import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { DriverProfile } from "../types";

export function useDriverProfile() {
  return useQuery({
    queryKey: ["driver-profile"],
    queryFn: async () => (await api.get<DriverProfile>("/api/drivers/me")).data,
    // While the driver is not approved, check again every 30 seconds
    refetchInterval: (query) =>
      query.state.data?.status === "APPROVED" ? false : 30000,
  });
}
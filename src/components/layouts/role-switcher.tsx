"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, UserCog } from "lucide-react";
import { useTranslation } from "@/i18n/provider";
import { useSession } from "@/stores/session";
import { useSwitchRole } from "@/features/authentication/hooks/use-auth";
import { homeRouteFor } from "@/lib/rbac";
import { DEMO } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DemoBadge } from "@/components/shared/demo-badge";

/**
 * The demo role switcher.
 *
 * It exists only because this is a prototype: it signs in as another seeded
 * account so every role can be reviewed without typing credentials. It is
 * clearly labelled as a demo tool.
 */
export function RoleSwitcher() {
  const { t } = useTranslation();
  const router = useRouter();
  const currentUser = useSession((state) => state.user);
  const switchRole = useSwitchRole();

  const accounts = [
    { role: "PATIENT", email: "patient@MediCare+.bd", label: "Patient", labelBn: "à¦°à§‹à¦—à§€" },
    { role: "DOCTOR", email: "doctor@MediCare+.bd", label: "Doctor", labelBn: "à¦¡à¦¾à¦•à§à¦¤à¦¾à¦°" },
    { role: "HOSPITAL_STAFF", email: "staff@MediCare+.bd", label: "Hospital staff", labelBn: "à¦¹à¦¾à¦¸à¦ªà¦¾à¦¤à¦¾à¦² à¦¸à§à¦Ÿà¦¾à¦«" },
    { role: "HOSPITAL_ADMIN", email: "hospitaladmin@MediCare+.bd", label: "Hospital admin", labelBn: "à¦¹à¦¾à¦¸à¦ªà¦¾à¦¤à¦¾à¦² à¦ªà§à¦°à¦¶à¦¾à¦¸à¦•" },
    { role: "DIAGNOSTIC_STAFF", email: "diagnostic@MediCare+.bd", label: "Diagnostic staff", labelBn: "à¦¡à¦¾à¦¯à¦¼à¦¾à¦—à¦¨à¦¸à§à¦Ÿà¦¿à¦• à¦¸à§à¦Ÿà¦¾à¦«" },
    { role: "SYSTEM_ADMIN", email: "admin@MediCare+.bd", label: "System admin", labelBn: "à¦¸à¦¿à¦¸à§à¦Ÿà§‡à¦® à¦ªà§à¦°à¦¶à¦¾à¦¸à¦•" },
  ];

  const onSwitch = (email: string) => {
    switchRole.mutate(email, {
      onSuccess: (user) => {
        router.push(homeRouteFor(user.role));
      },
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-2"
          disabled={switchRole.isPending}
          aria-label={t("common.switchRole")}
        >
          <UserCog className="size-4" />
          <span className="hidden sm:inline">{t("common.switchRole")}</span>
          <ChevronDown className="size-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center justify-between gap-2">
          {t("auth.chooseAnotherRole")}
          <DemoBadge label={t("common.demo")} />
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accounts.map((account) => (
          <DropdownMenuItem
            key={account.role}
            onClick={() => onSwitch(account.email)}
            className={
              currentUser?.role === account.role ? "bg-accent" : undefined
            }
          >
            <span className="flex flex-col">
              <span className="text-sm font-medium">{account.label}</span>
              <span className="text-xs text-muted-foreground">
                {account.email}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          {t("auth.demoAccountsHint")} Â· {DEMO.PASSWORD}
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

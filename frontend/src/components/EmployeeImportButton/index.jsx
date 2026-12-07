"use client";

import React, { useCallback, useState } from "react";
import { Button, Flex } from "@chakra-ui/react";
import toast from "react-hot-toast";
import FileUploaderWithColumnMapping from "@/components/FileUploaderWithColumnMapping";
import useBranches from "@/api/customHooks/useBranches";
import useDesignations from "@/api/customHooks/useDesignations";
import useDepartments from "@/api/customHooks/useDepartments";
import useSections from "@/api/customHooks/useSections";
import { importEmployees } from "@/api/helpers/employee";
import {
  buildEmployeeImportPayload,
  EMPLOYEE_IMPORT_SAMPLE_ROWS,
  EMPLOYEE_IMPORT_TARGET_COLUMNS,
} from "@/utils/employeeImport";
import { exportToExcel } from "@/utils/exportCSVFile";

/**
 * Reusable Excel/CSV import button + sample download for Employee records
 * (supports adding new employees and updating Designation, Branch, Rest Day, etc.).
 */
export default function EmployeeImportButton({ onSuccess, size = "sm" }) {
  const { branches } = useBranches();
  const { designations } = useDesignations();
  const { departments } = useDepartments();
  const { sections } = useSections();
  const [importing, setImporting] = useState(false);

  const handleImportMapped = useCallback(
    async (mappedRows) => {
      if (!mappedRows || mappedRows.length === 0) {
        toast.error("No rows to import");
        return;
      }

      const { payload, errors } = buildEmployeeImportPayload(mappedRows, {
        branches,
        designations,
        departments,
        sections,
      });

      if (errors.length > 0) {
        toast.error(errors.slice(0, 3).join(" | "));
      }

      if (payload.length === 0) {
        if (errors.length === 0) toast.error("No valid employee rows found");
        return;
      }

      setImporting(true);
      try {
        const res = await importEmployees(payload);
        if (res?.code === 200) {
          const { inserted = 0, updated = 0, failed = [] } = res.data || {};
          const parts = [];
          if (inserted > 0) parts.push(`${inserted} added`);
          if (updated > 0) parts.push(`${updated} updated`);
          if (parts.length > 0) {
            toast.success(`Employees imported (${parts.join(", ")})`);
          } else {
            toast.error("No employees were saved");
          }
          if (failed.length > 0) {
            toast.error(
              `${failed.length} row(s) failed: ${failed
                .slice(0, 2)
                .map((f) => `${f.employee_code || "Row"}: ${f.error}`)
                .join(" | ")}`
            );
          }
          onSuccess?.();
        } else {
          toast.error(res?.message || res?.msg || "Failed to import employees");
        }
      } catch (err) {
        toast.error(
          err?.message || err?.msg || "Error importing employees"
        );
      } finally {
        setImporting(false);
      }
    },
    [branches, designations, departments, sections, onSuccess]
  );

  const handleDownloadSample = () => {
    exportToExcel(
      [EMPLOYEE_IMPORT_SAMPLE_ROWS],
      ["Employees"],
      "employee_import_sample.xlsx"
    );
  };

  return (
    <Flex gap="8px" align="center" wrap="wrap">
      <Button
        variant="outline"
        size={size}
        bg="white"
        onClick={handleDownloadSample}
      >
        Sample Excel
      </Button>
      <FileUploaderWithColumnMapping
        showToast={false}
        targetColumns={EMPLOYEE_IMPORT_TARGET_COLUMNS}
        onDataMapped={handleImportMapped}
        disabled={importing}
        renderer={({ openFileSelector }) => (
          <Button
            variant="outline"
            size={size}
            bg="white"
            loading={importing}
            loadingText="Importing..."
            onClick={openFileSelector}
          >
            Import
          </Button>
        )}
      />
    </Flex>
  );
}

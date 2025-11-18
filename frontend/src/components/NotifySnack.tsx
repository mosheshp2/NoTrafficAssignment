import React from "react";
import { SnackbarState } from "../types";
import { Alert, Snackbar } from "@mui/material";

export const NotifySnack: React.FC<{
  snackbar: SnackbarState;
  close: () => void;
}> = ({ snackbar, close }) => {
  return (
    <Snackbar autoHideDuration={4000} onClose={close} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
      <Alert onClose={close} severity={snackbar.severity} variant="outlined">
        {snackbar.message}
      </Alert>
    </Snackbar>
  );
};

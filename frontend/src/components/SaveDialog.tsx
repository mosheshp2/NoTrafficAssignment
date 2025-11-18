import { Dialog, DialogTitle, IconButton, DialogContent, TextField, DialogActions, Button } from "@mui/material";
import { Close } from "@mui/icons-material";

import React from "react";

export const SaveDialog: React.FC<{ close: () => void; savePolygon: (_name: string) => void }> = ({ close, savePolygon }) => {
  const [polygonName, setPolygonName] = React.useState("");

  return (
    <Dialog open onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>
        Save Polygon
        <IconButton onClick={close} sx={{ position: "absolute", right: 8, top: 8 }}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Polygon Name"
          type="text"
          fullWidth
          variant="outlined"
          value={polygonName}
          onChange={(e) => setPolygonName(e.target.value)}
          onKeyUp={(e) => e.key === "Enter" && polygonName.trim() && savePolygon(polygonName)}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={close} variant="outlined">
          Cancel
        </Button>
        <Button onClick={() => savePolygon(polygonName)} variant="contained" disabled={!polygonName.trim()}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

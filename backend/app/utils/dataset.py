import torch
import numpy as np
from torch.utils.data import Dataset
from torch_geometric.data import Data
import os

class MultimodalDataset(Dataset):
    def __init__(self, csv_file, base_path=None, fc_thresh=0.3, verbose=True):
        """
        Multimodal MRI Dataset

        Args:
            csv_file (str): Path to CSV file containing `smri_path,fc_path,label`
            base_path (str): Base folder containing 'smri' and 'fmri_fc' folders
            fc_thresh (float): Threshold for functional connectivity adjacency
            verbose (bool): Print info while loading
        """
        self.base_path = base_path
        self.lines = open(csv_file).read().strip().split("\n")[1:]  # skip header
        self.fc_thresh = fc_thresh
        self.verbose = verbose

    def __len__(self):
        return len(self.lines)

    def __getitem__(self, idx):
        smri_p, fc_p, label = self.lines[idx].split(",")

        # ---- REMOVE 'data/' PREFIX IF PRESENT ----
        smri_p = smri_p.replace("data/", "") if smri_p.startswith("data/") else smri_p
        fc_p   = fc_p.replace("data/", "") if fc_p.startswith("data/") else fc_p

        # ---- Prepend base_path if provided ----
        if self.base_path is not None:
            if not os.path.isabs(smri_p):
                smri_p = os.path.join(self.base_path, smri_p)
            if not os.path.isabs(fc_p):
                fc_p = os.path.join(self.base_path, fc_p)

        # ---- Check if files exist ----
        if not os.path.isfile(smri_p):
            raise FileNotFoundError(f"sMRI file not found: {smri_p}")
        if not os.path.isfile(fc_p):
            raise FileNotFoundError(f"fMRI FC file not found: {fc_p}")

        if self.verbose:
            print(f"Loading sMRI: {smri_p}, FC: {fc_p}, label: {label}")

        # ---- Load sMRI ----
        smri = torch.tensor(np.load(smri_p), dtype=torch.float32)

        # ---- Load FC ----
        fc = np.load(fc_p)

        # ---- Normalize FC ----
        fc = (fc - fc.mean()) / (fc.std() + 1e-6)
        adj = (fc > self.fc_thresh)
        edge_index = torch.tensor(np.vstack(np.where(adj)), dtype=torch.long)

        # ---- Node features = 1 per ROI ----
        x = torch.ones((fc.shape[0], 1), dtype=torch.float32)

        graph = Data(x=x, edge_index=edge_index)
        label = torch.tensor(int(label), dtype=torch.long)

        return smri, graph, label
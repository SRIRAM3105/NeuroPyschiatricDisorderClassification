import torch
import torch.nn as nn
import torch.nn.functional as F

class SMRIEncoder(nn.Module):
    def __init__(self, in_dim=400, hidden=256, out_dim=128):
        super().__init__()

        self.fc1 = nn.Linear(in_dim, hidden)
        self.fc2 = nn.Linear(hidden, hidden)
        self.fc_out = nn.Linear(hidden, out_dim)

    def forward(self, x, return_intermediate=False):
        """
        x: (B, 400)
        """

        h1 = F.relu(self.fc1(x))     # 🧠 anatomical abstraction
        h2 = F.relu(self.fc2(h1))    # 🧠 higher-level structure
        out = self.fc_out(h2)        # final sMRI embedding

        if return_intermediate:
            return {
                "fc1": h1,
                "fc2": h2,
                "embedding": out
            }

        return out


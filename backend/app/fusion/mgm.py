import torch
import torch.nn as nn

class MGM(nn.Module):
    def __init__(self, dim):
        super().__init__()
        self.gate = nn.Sequential(
            nn.Linear(dim * 2, dim),
            nn.Sigmoid()
        )

    def forward(self, Fs, Ff):
        """
        Fs: sMRI embedding (B, D)
        Ff: fMRI embedding (B, D)
        """

        g = self.gate(torch.cat([Fs, Ff], dim=1))
        fused = g * Fs + (1 - g) * Ff
        return fused


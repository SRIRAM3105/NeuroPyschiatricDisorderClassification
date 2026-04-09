import torch
import torch.nn as nn
import torch.nn.functional as F

class CMAM(nn.Module):
    def __init__(self, dim):
        super().__init__()

        self.q = nn.Linear(dim, dim)
        self.k = nn.Linear(dim, dim)
        self.v = nn.Linear(dim, dim)

    def forward(self, Fs, Ff):
        """
        Fs: sMRI embedding (B, D)
        Ff: fMRI embedding (B, D)
        """

        Q = self.q(Fs)
        K = self.k(Ff)
        V = self.v(Ff)

        attn = F.softmax(
            torch.sum(Q * K, dim=1, keepdim=True),
            dim=0
        )

        fused = Fs + attn * V
        return fused


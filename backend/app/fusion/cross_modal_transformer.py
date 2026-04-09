import torch
import torch.nn as nn

class CrossModalTransformer(nn.Module):
    def __init__(self, dim=128, heads=4):
        super().__init__()

        self.attn = nn.MultiheadAttention(
            embed_dim=dim,
            num_heads=heads,
            batch_first=True
        )

        self.norm = nn.LayerNorm(dim)

    def forward(self, Fs, Ff, return_intermediate=False):
        """
        Fs, Ff: (B, 128)
        """

        tokens = torch.stack([Fs, Ff], dim=1)   # (B, 2, 128)

        attn_out, attn_weights = self.attn(tokens, tokens, tokens)
        fused_tokens = self.norm(attn_out + tokens)  # (B, 2, 128)

        # 🔑 TOKEN POOLING (MANDATORY)
        fused = fused_tokens.mean(dim=1)  # (B, 128)

        if return_intermediate:
            return {
                "tokens": tokens,
                "attention": attn_weights,
                "fused_tokens": fused_tokens,
                "fused": fused
            }

        return fused


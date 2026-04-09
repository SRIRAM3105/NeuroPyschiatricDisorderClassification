import torch
import torch.nn as nn
from torch_geometric.nn import GATConv, global_mean_pool

class FMRIEncoder(nn.Module):
    def __init__(self, in_dim=1, hidden=64, out_dim=128):
        super().__init__()

        self.gat1 = GATConv(in_dim, hidden, heads=4, concat=True)
        self.gat2 = GATConv(hidden * 4, out_dim, heads=1, concat=False)

    def forward(self, data):
        x, edge_index, batch = data.x, data.edge_index, data.batch

        x = self.gat1(x, edge_index)
        x = torch.relu(x)
        x = self.gat2(x, edge_index)

        graph_emb = global_mean_pool(x, batch)
        return graph_emb


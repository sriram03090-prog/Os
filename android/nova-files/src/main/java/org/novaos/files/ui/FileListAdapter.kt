package org.novaos.files.ui

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import org.novaos.files.R
import org.novaos.files.databinding.ItemFileRowBinding
import org.novaos.files.model.FileCatalogLogic
import org.novaos.files.model.FileItem
import java.text.DateFormat
import java.util.Date

class FileListAdapter(
    private val onItemClick: (FileItem) -> Unit,
    private val onItemLongClick: (FileItem) -> Unit
) : ListAdapter<FileItem, FileListAdapter.FileViewHolder>(DiffCallback) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): FileViewHolder {
        val binding = ItemFileRowBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return FileViewHolder(binding, onItemClick, onItemLongClick)
    }

    override fun onBindViewHolder(holder: FileViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    class FileViewHolder(
        private val binding: ItemFileRowBinding,
        private val onItemClick: (FileItem) -> Unit,
        private val onItemLongClick: (FileItem) -> Unit
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(item: FileItem) {
            val context = binding.root.context
            binding.fileNameText.text = item.name
            binding.typeBadge.text = if (item.isDirectory) {
                context.getString(R.string.folder_badge)
            } else {
                context.getString(R.string.file_badge)
            }

            val modified = if (item.lastModifiedMillis > 0L) {
                DateFormat.getDateInstance(DateFormat.MEDIUM).format(Date(item.lastModifiedMillis))
            } else {
                ""
            }
            binding.fileMetaText.text = if (item.isDirectory) {
                modified
            } else {
                val sizeLabel = FileCatalogLogic.formatSize(item.sizeBytes)
                if (modified.isNotEmpty()) "$sizeLabel • $modified" else sizeLabel
            }

            binding.root.contentDescription = "${binding.typeBadge.text} ${item.name}"
            binding.root.setOnClickListener { onItemClick(item) }
            binding.root.setOnLongClickListener {
                onItemLongClick(item)
                true
            }
        }
    }

    private object DiffCallback : DiffUtil.ItemCallback<FileItem>() {
        override fun areItemsTheSame(oldItem: FileItem, newItem: FileItem): Boolean {
            return oldItem.uriString == newItem.uriString
        }

        override fun areContentsTheSame(oldItem: FileItem, newItem: FileItem): Boolean {
            return oldItem == newItem
        }
    }
}

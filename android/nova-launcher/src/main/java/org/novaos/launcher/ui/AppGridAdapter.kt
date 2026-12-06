package org.novaos.launcher.ui

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import org.novaos.design.NovaIconShape
import org.novaos.launcher.R
import org.novaos.launcher.databinding.ItemAppTileBinding
import org.novaos.launcher.model.AppEntry

class AppGridAdapter(
    private val onAppClick: (AppEntry) -> Unit,
    private val onAppLongClick: (AppEntry) -> Unit
) : ListAdapter<AppEntry, AppGridAdapter.AppViewHolder>(DiffCallback) {

    private var iconShape: NovaIconShape = NovaIconShape.SQUIRCLE
    private var pinnedKeys: Set<String> = emptySet()

    fun updatePresentation(shape: NovaIconShape, pinned: Set<String>) {
        val changed = iconShape != shape || pinnedKeys != pinned
        iconShape = shape
        pinnedKeys = pinned
        if (changed) {
            notifyDataSetChanged()
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): AppViewHolder {
        val binding = ItemAppTileBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return AppViewHolder(binding, onAppClick, onAppLongClick)
    }

    override fun onBindViewHolder(holder: AppViewHolder, position: Int) {
        val entry = getItem(position)
        holder.bind(entry, iconShape, pinnedKeys.contains(entry.componentKey))
    }

    class AppViewHolder(
        private val binding: ItemAppTileBinding,
        private val onAppClick: (AppEntry) -> Unit,
        private val onAppLongClick: (AppEntry) -> Unit
    ) : RecyclerView.ViewHolder(binding.root) {

        fun bind(entry: AppEntry, shape: NovaIconShape, isPinned: Boolean) {
            binding.appLabel.text = entry.label
            binding.appIcon.setImageDrawable(entry.icon)

            val backgroundRes = when (shape) {
                NovaIconShape.SQUIRCLE -> R.drawable.bg_icon_squircle
                NovaIconShape.CIRCLE -> R.drawable.bg_icon_circle
                NovaIconShape.ROUNDED -> R.drawable.bg_icon_rounded
            }
            binding.iconFrame.setBackgroundResource(backgroundRes)

            val context = binding.root.context
            binding.root.contentDescription = if (isPinned) {
                context.getString(R.string.app_tile_pinned_cd, entry.label)
            } else {
                context.getString(R.string.app_tile_unpinned_cd, entry.label)
            }

            binding.root.setOnClickListener { onAppClick(entry) }
            binding.root.setOnLongClickListener {
                onAppLongClick(entry)
                true
            }
        }
    }

    private object DiffCallback : DiffUtil.ItemCallback<AppEntry>() {
        override fun areItemsTheSame(oldItem: AppEntry, newItem: AppEntry): Boolean {
            return oldItem.componentKey == newItem.componentKey
        }

        override fun areContentsTheSame(oldItem: AppEntry, newItem: AppEntry): Boolean {
            return oldItem.label == newItem.label &&
                oldItem.componentKey == newItem.componentKey
        }
    }
}

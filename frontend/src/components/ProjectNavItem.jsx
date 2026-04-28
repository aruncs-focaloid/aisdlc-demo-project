export default function ProjectNavItem({
  id,
  name,
  description,
  isSelected,
  onSelect,
}) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
        isSelected
          ? 'bg-blue-100 border-l-4 border-blue-500'
          : 'bg-gray-50 border-l-2 border-transparent hover:bg-gray-100'
      }`}
    >
      <p className="font-medium text-gray-900">{name}</p>
      {description && (
        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{description}</p>
      )}
    </button>
  )
}

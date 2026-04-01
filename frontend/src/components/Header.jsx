const Header = () => {
  return (
    <header className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between shadow-sm">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Admin Dashboard</h2>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="font-medium text-gray-700">Administrator</div>
          <div className="text-xs text-green-500">● Online</div>
        </div>
        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-2xl">
          👨‍⚕️
        </div>
      </div>
    </header>
  )
}

export default Header
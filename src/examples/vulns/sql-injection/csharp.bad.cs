using System.Data.Common;

static class SqlInjectionBad
{
    // [show]
    static DbDataReader FindUser(DbConnection db, string name)
    {
        var query = db.CreateCommand();
        query.CommandText = $"SELECT id, name FROM users WHERE name = '{name}'";
        return query.ExecuteReader();
    }
    // [/show]
}
